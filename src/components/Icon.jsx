import {
  Activity, ArrowLeft, DocumentUpload, Element3, ExportCurve, Filter, Logout, More, Notification, SearchNormal, Setting2, Scroll, ArrowRight, Box, Chart, DocumentText, Eye, EyeSlash, Grid2, Key, Lock,
  Profile2User, ReceiptText, ShieldTick, ShoppingCart, Sms, StatusUp,
  SmsTracking, TickCircle, Truck, User, UserAdd, Wallet, Warning2,
} from 'iconsax-reactjs'

const icons = {
  activity: Activity,
  upload: DocumentUpload,
  columns: Element3,
  download: ExportCurve,
  filter: Filter,
  logout: Logout,
  more: More,
  bell: Notification,
  search: SearchNormal,
  settings: Setting2,
  logs: Scroll,
  analytics: StatusUp,
  arrow: ArrowRight,
  back: ArrowLeft,
  chart: Chart,
  check: TickCircle,
  customers: Profile2User,
  expenses: ReceiptText,
  eye: Eye,
  eyeSlash: EyeSlash,
  grid: Grid2,
  inventory: Box,
  key: Key,
  lock: Lock,
  mail: Sms,
  mailTracking: SmsTracking,
  reporting: DocumentText,
  sales: ShoppingCart,
  shield: ShieldTick,
  truck: Truck,
  user: User,
  userAdd: UserAdd,
  wallet: Wallet,
  warning: Warning2,
}

export default function Icon({ name }) {
  const Glyph = icons[name]
  return <Glyph variant="Linear" color="currentColor" size={18} aria-hidden="true" focusable="false" />
}
