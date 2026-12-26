export interface Party {
  fullName: string
  fatherName: string
  nationalId: string
  residence: string
}

export interface Vehicle {
  type: string
  model: string
  system: string
  color: string
  cylinderCount: string
  wheelCount: string
  chassisNo: string
  engineNo: string
  plateNo: string
}

export type AccountKind = 'card' | 'sheba' | 'account'

export interface GuaranteeCheck {
  enabled: boolean
  number: string
  sayadId: string
  bank: string
  amountRial: string
  date: string
}

export interface Payment {
  amountRial: string
  buyerBank: string
  buyerAccountType: AccountKind
  buyerAccount: string
  sellerAccountType: AccountKind
  sellerAccount: string
  sellerBank: string
  date: string
  time: string
  guarantee: GuaranteeCheck
}

export interface SaleContract {
  id: string
  createdAt: string
  updatedAt: string
  seller: Party
  buyer: Party
  vehicle: Vehicle
  payment: Payment
  transferDate: string
  transferAddress: string
  poaDays: string
  deliveryDate: string
  deliveryTime: string
  contractDate: string
  contractTime: string
  witness1Name: string
  witness2Name: string
}

export function emptyParty(): Party {
  return {
    fullName: '',
    fatherName: '',
    nationalId: '',
    residence: '',
  }
}

export function emptyGuarantee(): GuaranteeCheck {
  return {
    enabled: false,
    number: '',
    sayadId: '',
    bank: '',
    amountRial: '',
    date: '',
  }
}

export function emptyContract(): SaleContract {
  return {
    id: '',
    createdAt: '',
    updatedAt: '',
    seller: emptyParty(),
    buyer: emptyParty(),
    vehicle: {
      type: '',
      model: '',
      system: '',
      color: '',
      cylinderCount: '',
      wheelCount: '',
      chassisNo: '',
      engineNo: '',
      plateNo: '',
    },
    payment: {
      amountRial: '',
      buyerBank: '',
      buyerAccountType: 'sheba',
      buyerAccount: '',
      sellerAccountType: 'sheba',
      sellerAccount: '',
      sellerBank: '',
      date: '',
      time: '',
      guarantee: emptyGuarantee(),
    },
    transferDate: '',
    transferAddress: '',
    poaDays: '',
    deliveryDate: '',
    deliveryTime: '',
    contractDate: '',
    contractTime: '',
    witness1Name: '',
    witness2Name: '',
  }
}

export function cloneContract(source: SaleContract): SaleContract {
  return JSON.parse(JSON.stringify(source)) as SaleContract
}
