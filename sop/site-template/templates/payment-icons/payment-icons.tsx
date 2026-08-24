// Payment Icons — SVG inline components
// 用途：页脚支付方式展示
// 使用：import { VisaIcon, MastercardIcon, AmexIcon, PayPalIcon, ApplePayIcon } from './payment-icons'

export function VisaIcon({ className = '', size = 40 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.6)} viewBox="0 0 120 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Visa">
      <rect width="120" height="72" rx="8" fill="#1A1F71" />
      <path d="M49.2 46.5H45.8L48 26.3H51.4L49.2 46.5ZM37.5 26.7L33.4 37.8L32.9 35.2L32.9 35.2C32 32.3 29.1 29.1 25.6 27.6L29.7 46.3H33.2L39.2 27.7C39.9 27.4 41.1 27 42.1 26.7H37.5ZM62.2 26.9C61.3 26.6 59.9 26.3 58.4 26.3C54.4 26.3 51.5 28.5 51.5 31.7C51.5 34.1 53.7 35.4 55.3 36.1C57 36.9 57.5 37.5 57.5 38.2C57.5 39.4 56 40 54.6 40C53 40 51.5 39.6 50.2 38.8L49.7 38.6L49.2 41.2C50.2 41.7 52 42.1 53.8 42.1C58 42.1 60.8 40 60.8 36.5C60.8 34.6 59.6 33.1 57 31.8C55.5 31 54.6 30.3 54.6 29.5C54.6 28.8 55.5 28.1 57.3 28.1C58.7 28.1 60.1 28.6 61 29.1L61.4 29.3L62.2 26.9ZM75.3 26.3H72C70.5 26.3 69.5 26.9 69 28.3L61.2 46.5H64.8L65.9 43.3H72.4L73.1 46.5H76.3L75.3 26.3ZM66.8 37.8L70 29.1L71.8 37.8H66.8ZM86 26.3H82.5C81.1 26.3 80.1 26.9 79.7 28.3L71.8 46.5H75.4L76.6 43.3H82.6L83.3 46.5H86.7L86 26.3ZM80.2 37.8L83.3 29.1L84.4 32.5L83.2 37.8H80.2ZM99.1 26.3H95.6C94.2 26.3 93.2 26.9 92.8 28.3L84.9 46.5H88.5L89.7 43.3H95.7L96.4 46.5H99.8L99.1 26.3ZM93.3 37.8L96.4 29.1L97.5 32.5L96.3 37.8H93.3Z" fill="white" />
    </svg>
  )
}

export function MastercardIcon({ className = '', size = 40 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.6)} viewBox="0 0 120 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
      <rect width="120" height="72" rx="8" fill="#252525" />
      <circle cx="46" cy="36" r="18" fill="#EB001B" />
      <circle cx="74" cy="36" r="18" fill="#F79E1B" />
      <path d="M60 20.3C64.8 24.1 68 29.8 68 36C68 42.2 64.8 47.9 60 51.7C55.2 47.9 52 42.2 52 36C52 29.8 55.2 24.1 60 20.3Z" fill="#FF5F00" />
    </svg>
  )
}

export function AmexIcon({ className = '', size = 40 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.6)} viewBox="0 0 120 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="American Express">
      <rect width="120" height="72" rx="8" fill="#006FCF" />
      <path d="M24 22H18L14 33L10 22H4L10 50H16L22 33L18 50H24L30 50H36L30 22H24Z" fill="white" />
      <path d="M44 22H38V50H44V22Z" fill="white" />
      <path d="M56 22L50 36L48 30H46V50H52V36L54 42H56L58 36V50H64V22H56Z" fill="white" />
      <path d="M76 22L70 36L68 30H66V50H72V36L74 42H76L78 36V50H84V22H76Z" fill="white" />
      <path d="M96 22H86V28H96V34H88V40H96V46H86V50H96V22Z" fill="white" />
      <path d="M110 22H104L98 33L96 28H94V50H100V36L102 42H104L106 36V50H112V22H110Z" fill="white" />
    </svg>
  )
}

export function PayPalIcon({ className = '', size = 40 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.6)} viewBox="0 0 120 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="PayPal">
      <rect width="120" height="72" rx="8" fill="#003087" />
      <path d="M48 54L51 36H58C64 36 67 33 66 29C65 25 61 24 56 24H42L36 54H48Z" fill="#009CDE" />
      <path d="M52 58L55 40H62C68 40 71 37 70 33C69 29 65 28 60 28H46L40 58H52Z" fill="#012169" />
    </svg>
  )
}

export function ApplePayIcon({ className = '', size = 40 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.6)} viewBox="0 0 120 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Apple Pay">
      <rect width="120" height="72" rx="8" fill="#000000" />
      <path d="M38 42C38 37.5 41 35 43.5 35C43.8 35 44.2 35 44.5 35.1C45.5 31.5 47.5 29 51 29C53 29 55 30 56 30C57 30 59.5 29 62 29C66 29 68 31.5 68.5 35.5C64.5 38 65 44 70 44H56C55 47 57 49 60 49C63 49 64.5 47.5 66 46L67 46C67 46 68.5 51 73 51C73 51 73 54 68 57C65 59 61 59 59 59C55 59 53 56.5 49 56.5C45 56.5 42 59 40 59C38 59 35 57 33 54C30 50 28 43 33 39C35 36.5 38 36 38 36V42ZM58 33C59.5 31.5 60.5 30 60.5 30C60.5 30 61 31.5 59.5 33C58 34.5 56.5 35.5 56 35.5C55.5 35.5 56.5 34.5 58 33Z" fill="white" />
      <path d="M82 29H87L92 43L97 29H102L95 51H90L82 29Z" fill="white" />
    </svg>
  )
}
