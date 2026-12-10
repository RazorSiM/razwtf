export default defineNuxtPlugin((nuxtApp) => {
  const { theme } = useTheme()

  nuxtApp.hook('app:mounted', () => {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'light' || attr === 'dark') {
      theme.value = attr
    }
  })

  watch(theme, (next) => {
    document.documentElement.setAttribute('data-theme', next)
  })
})
