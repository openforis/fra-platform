import { BaseProtocol } from 'server/db/db'
import { getCountryUpdateRequestDDL } from 'server/db/repository/public/ddl/getCreatePublicSchemaDDL'

export default async (client: BaseProtocol): Promise<void> => {
  await client.query(getCountryUpdateRequestDDL())
}
