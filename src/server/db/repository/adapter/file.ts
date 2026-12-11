import { File } from 'meta/file/file'
import { Objects } from 'utils/objects'

export type FileDB = {
  created_at: string
  id: number
  name: string
  size: number
  uuid: string
}

export const FileAdapter = (fileDB: FileDB): File => {
  return Objects.camelize(fileDB)
}
