export default defineNuxtRouteMiddleware(async (to) => {
  // Halaman login tidak perlu pengecekan
  if (to.path === '/login') return

  let user: { id: number; username: string; role: string } | null = null

  try {
    const res = await $fetch<{ user: { id: number; username: string; role: string } }>('/api/auth/me')
    user = res.user
  } catch {
    return navigateTo('/login')
  }

  // Halaman admin hanya untuk role 'admin'
  if (to.path.startsWith('/admin') && user?.role !== 'admin') {
    return navigateTo('/')
  }

  // Redirect admin dari halaman kasir (/) ke dashboard admin
  if (to.path === '/' && user?.role === 'admin') {
    return navigateTo('/admin/menus')
  }
})
