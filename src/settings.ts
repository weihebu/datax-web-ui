export interface AppSettings {
  title: string
  tagsView: boolean
  fixedHeader: boolean
  sidebarLogo: boolean
}

const defaultSettings: AppSettings = {
  title: 'DataX Web',
  tagsView: true,
  fixedHeader: false,
  sidebarLogo: false
}

export default defaultSettings
