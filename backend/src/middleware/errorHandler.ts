import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error(err);

  if (err.message === 'Недопустимый формат файла') {
    res.status(400).json({ error: 'Недопустимый формат файла' });
    return;
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'Файл слишком большой' });
    return;
  }

  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
};