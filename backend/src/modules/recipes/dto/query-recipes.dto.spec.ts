import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { QueryRecipesDto } from './query-recipes.dto';

describe('QueryRecipesDto', () => {
  const pipe = new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true,
  });
  const parse = (query: Record<string, unknown>) =>
    pipe.transform(query, { type: 'query', metatype: QueryRecipesDto });

  it('defaults to the first ten recipes', async () => {
    await expect(parse({})).resolves.toMatchObject({ skip: 0, take: 10 });
  });

  it('trims filters and converts pagination to integers', async () => {
    await expect(parse({ keyword: ' ayam ', category: ' sarapan ', skip: '6', take: '6' }))
      .resolves.toMatchObject({ keyword: 'ayam', category: 'sarapan', skip: 6, take: 6 });
  });

  it.each([
    { skip: '-1' }, { take: '0' }, { take: '51' }, { skip: '1.5' },
    { keyword: 'a'.repeat(81) }, { category: ['a', 'b'] }, { unknown: '1' },
  ])('rejects invalid query %j', async query => {
    await expect(parse(query)).rejects.toThrow(BadRequestException);
  });
});
