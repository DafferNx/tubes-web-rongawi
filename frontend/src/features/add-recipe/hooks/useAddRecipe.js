'use client';
import { useState, useEffect, useCallback } from 'react';
import { getCategories, parseRecipeWithAi, saveRecipe } from '../api/addRecipeApi';
import { getErrorMessage } from '@/shared/lib/axiosClient';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // Max 2MB

function compressImageToDataUrl(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak valid.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function useAddRecipe() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [servings, setServings] = useState('');
  const [difficulty, setDifficulty] = useState('Mudah');
  const [desc, setDesc] = useState('');
  const [ingredient, setIngredient] = useState(['']);
  const [steps, setSteps] = useState(['']);

  const [image, setImage] = useState(null);
  const [previewImg, setPreviewImg] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState('');

  // State fitur autofill AI (Groq)
  const [aiInput, setAiInput] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  const [errors, setErrors] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(null);

  // Load ulang kategori jika gagal
  const loadCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    setCategoryError('');
    try {
      const data = await getCategories();
      setCategories(data);
      if (data.length > 0) {
        setCategory((current) => current || data[0].name);
      }
    } catch (error) {
      setCategoryError(getErrorMessage(error));
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  // Ambil data kategori
  useEffect(() => {
    let isActive = true;
    getCategories()
      .then((data) => {
        if (!isActive) return;
        setCategories(data);
        if (data.length > 0) {
          setCategory((current) => current || data[0].name);
        }
      })
      .catch((error) => {
        if (!isActive) return;
        setCategoryError(getErrorMessage(error));
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoadingCategories(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Rapikan catatan resep mentah dengan Groq AI lalu isi form otomatis
  const handleAiAutofill = async () => {
    if (aiInput.trim().length < 5) {
      setAiError('Masukkan catatan resep minimal 5 karakter terlebih dahulu.');
      return;
    }

    setAiError('');
    setIsGeneratingAi(true);
    try {
      const result = await parseRecipeWithAi(aiInput.trim());
      if (result.title) setTitle(result.title);
      if (result.category) setCategory(result.category);
      if (result.cookingTime) setCookingTime(result.cookingTime);
      if (result.servings) setServings(String(result.servings));
      if (result.difficulty) setDifficulty(result.difficulty);
      if (result.description) setDesc(result.description);
      if (Array.isArray(result.ingredients) && result.ingredients.length > 0) {
        setIngredient(result.ingredients);
      }
      if (Array.isArray(result.steps) && result.steps.length > 0) {
        setSteps(result.steps);
      }
      setErrors({});
    } catch (error) {
      setAiError(getErrorMessage(error));
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Validasi input form
  const validateForm = () => {
    const newErrors = {};
    const validIngredients = ingredient.map((item) => item.trim()).filter(Boolean);
    const validSteps = steps.map((item) => item.trim()).filter(Boolean);

    if (!title.trim()) {
      newErrors.title = 'Judul resep wajib diisi.';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Judul resep minimal 3 karakter.';
    }

    if (!category.trim()) {
      newErrors.category = 'Silakan pilih kategori resep.';
    }

    if (!desc.trim()) {
      newErrors.desc = 'Deskripsi resep wajib diisi.';
    } else if (desc.trim().length < 10) {
      newErrors.desc = 'Deskripsi terlalu singkat (minimal 10 karakter).';
    }

    if (validIngredients.length === 0) {
      newErrors.ingredient = 'Minimal 1 bahan masakan harus diisi dengan benar.';
    }

    if (validSteps.length === 0) {
      newErrors.steps = 'Minimal 1 langkah memasak harus diisi dengan benar.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validasi, kompres, dan preview foto sebagai Base64 Data URL
  const handleImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Format file harus berupa gambar (JPG, PNG, atau WEBP).',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Ukuran foto terlalu besar. Maksimal 2MB.',
      }));
      return;
    }

    try {
      const dataUrl = await compressImageToDataUrl(file);
      setErrors((prev) => ({ ...prev, photo: undefined }));
      setImage(file);
      setPreviewImg(dataUrl);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        photo: error.message || 'Gagal memproses gambar.',
      }));
    }
  };

  const resetForm = () => {
    setTitle('');
    setCookingTime('');
    setServings('');
    setDifficulty('Mudah');
    setDesc('');
    setIngredient(['']);
    setSteps(['']);
    setImage(null);
    setPreviewImg('');
    setAiInput('');
    setAiError('');
    setErrors({});
    setFileInputKey((prev) => prev + 1);
    if (categories.length > 0) {
      setCategory(categories[0].name);
    }
  };

  // Kirim data resep ke Backend NestJS
  const submitRecipe = async () => {
    if (!validateForm()) return;

    const parsedServings = Number(servings);
    const recipeData = {
      title: title.trim(),
      category,
      description: desc.trim(),
      ingredients: ingredient.map((item) => item.trim()).filter(Boolean),
      steps: steps.map((item) => item.trim()).filter(Boolean),
      ...(cookingTime.trim() ? { cookingTime: cookingTime.trim() } : {}),
      ...(servings !== '' && Number.isInteger(parsedServings) && parsedServings >= 1
        ? { servings: parsedServings }
        : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(previewImg ? { imageUrl: previewImg } : {}),
    };

    setMessage('');
    setLoading(true);
    try {
      await saveRecipe(recipeData);
      setMessage('Resep berhasil ditambahkan ke database!');
      setIsSuccess(true);
    } catch (error) {
      setMessage(getErrorMessage(error));
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitRecipe();
  };

  const closeModal = () => {
    setMessage('');
    if (isSuccess) {
      resetForm();
    }
  };

  return {
    title,
    setTitle,
    category,
    setCategory,
    cookingTime,
    setCookingTime,
    servings,
    setServings,
    difficulty,
    setDifficulty,
    desc,
    setDesc,
    ingredient,
    setIngredient,
    steps,
    setSteps,
    previewImg,
    fileInputKey,
    categories,
    isLoadingCategories,
    categoryError,
    aiInput,
    setAiInput,
    isGeneratingAi,
    aiError,
    errors,
    isLoading,
    message,
    isSuccess,
    loadCategories,
    handleAiAutofill,
    handleImg,
    handleSubmit,
    submitRecipe,
    closeModal,
  };
}
