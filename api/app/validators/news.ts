import vine from '@vinejs/vine'

// 150 : la taille de la colonne "title"
export const newsValidator = vine.create({
  title: vine.string().trim().minLength(1).maxLength(150),
  content: vine.string().trim().minLength(1).maxLength(2000),
})
