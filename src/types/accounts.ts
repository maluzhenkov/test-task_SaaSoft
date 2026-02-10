export type AccountType = 'LDAP' | 'LOCAL'

export interface AccountLabelItem {
  text: string
}

export interface Account {
  id: string
  labels: AccountLabelItem[]
  type: AccountType
  login: string
  password: string | null
}

export interface AccountValidationErrors {
  labels?: boolean
  type?: boolean
  login?: boolean
  password?: boolean
}

