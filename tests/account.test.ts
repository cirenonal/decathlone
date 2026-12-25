import { describe, expect, it } from 'vitest'
import { useAccountStore } from '~/stores/account'
import { useAuthStore } from '~/stores/auth'
import { demoLogin } from './helpers'

const address = {
  title: 'İş',
  fullName: 'Demo Kullanıcı',
  phone: '05321234567',
  city: 'Yalova',
  district: 'Merkez',
  line1: 'Test Mah. 2',
}

describe('adresler', () => {
  it('yeni varsayılan adres eskisinin yerini alır', async () => {
    await useAuthStore().login(demoLogin)
    const account = useAccountStore()
    await account.fetchAddresses()
    await account.saveAddress({ ...address, isDefault: true })
    await account.fetchAddresses()
    expect(account.addresses).toHaveLength(2)
    expect(account.addresses.filter((a) => a.isDefault).map((a) => a.title)).toEqual(['İş'])
  })

  it('varsayılan olmayan adres mevcut varsayılanı değiştirmez', async () => {
    await useAuthStore().login(demoLogin)
    const account = useAccountStore()
    await account.fetchAddresses()
    await account.saveAddress({ ...address, isDefault: false })
    expect(account.addresses.filter((a) => a.isDefault).map((a) => a.title)).toEqual(['Ev'])
  })

  it('kayıtlı adresi varsayılan yapar, sırayı değiştirmez', async () => {
    await useAuthStore().login(demoLogin)
    const account = useAccountStore()
    await account.fetchAddresses()
    const work = await account.saveAddress({ ...address, isDefault: true })
    const home = account.addresses[0]!
    await account.saveAddress({ ...home, isDefault: true })
    await account.fetchAddresses()
    expect(account.addresses.map((a) => [a.id, a.isDefault])).toEqual([
      [home.id, true],
      [work.id, false],
    ])
  })
})
