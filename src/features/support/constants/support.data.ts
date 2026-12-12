import { FeedbackTypeEnum } from '../types/support.types'
import type { FaqCategory, FaqItem, FeedbackTypeOption, MessageCenterTab, MessageItem, SupportChannel } from "../types/support.types";

export const MESSAGE_CENTER_TABS: readonly MessageCenterTab[] = [
  { id: "support", label: "Support" },
  { id: "news", label: "News", badge: 2 },
  { id: "notice", label: "Notice", badge: 18 },
  { id: "marquee", label: "Marquee" },
  { id: "feedback", label: "Reward Feedback" },
] as const;

export const FEEDBACK_TYPE_OPTIONS: readonly FeedbackTypeOption[] = [
  { value: FeedbackTypeEnum.FEATURE_SUGGESTION, label: "Feature Suggestion" },
  { value: FeedbackTypeEnum.UI_UX, label: "UI / UX Improvement" },
  { value: FeedbackTypeEnum.BUG_REPORT, label: "Bug Report" },
  { value: FeedbackTypeEnum.DEPOSIT_WITHDRAWAL, label: "Deposit / Withdrawal Issue" },
  { value: FeedbackTypeEnum.GAME_ISSUE, label: "Game Issue" },
  { value: FeedbackTypeEnum.OTHER, label: "Other" },
] as const;

export const FEEDBACK_TYPE_LABELS: Record<FeedbackTypeEnum, string> = {
  [FeedbackTypeEnum.FEATURE_SUGGESTION]: "Feature Suggestion",
  [FeedbackTypeEnum.UI_UX]: "UI / UX Improvement",
  [FeedbackTypeEnum.BUG_REPORT]: "Bug Report",
  [FeedbackTypeEnum.DEPOSIT_WITHDRAWAL]: "Deposit / Withdrawal Issue",
  [FeedbackTypeEnum.GAME_ISSUE]: "Game Issue",
  [FeedbackTypeEnum.OTHER]: "Other",
};

export const SUPPORT_CHANNELS: readonly SupportChannel[] = [
  {
    id: "whatsapp",
    nickname: "SR666 | Official Channel",
    handle: "SR666 | Official Channel",
    onlineTime: "00:00 - 23:59",
    url: "https://whatsapp.com/channel/0029Vb96R4EFy72EnJPsDx0n",
  },
  {
    id: "facebook",
    nickname: "SR666",
    handle: "SR666COM",
    onlineTime: "00:00 - 23:59",
    url: "https://www.facebook.com/share/1HvhSzdjT8/",
  },
  {
    id: "telegram",
    nickname: "sr666 | Official Channel",
    handle: "developerzamil",
    onlineTime: "00:00 - 23:59",
    url: "https://t.me/developerzamil",
  },
  {
    id: "instagram",
    nickname: "SR666 | Official",
    handle: "zamilakhter.ai",
    onlineTime: "00:00 - 23:59",
    url: "https://www.instagram.com/zamilakhter.ai/",
  },
] as const;

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  { id: "other", label: "Other Questions" },
  { id: "cashout", label: "Cashout Questions" },
  { id: "reload", label: "Reload Questions" },
  { id: "game", label: "Game Questions" },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "perf-calc",
    categoryId: "other",
    question: "How is Performance calculated?",
    answer: "Performance is calculated from your verified referral activity and eligible daily volume, updated automatically every cycle.",
  },
  {
    id: "perf-level",
    categoryId: "other",
    question: "Where can I check my Performance level and rewards?",
    answer: "Open the Profile tab and select My Records to review your current Performance level, history, and reward breakdowns.",
  },
  {
    id: "referral-share",
    categoryId: "other",
    question: "Where can I share the referral code?",
    answer: "Go to Profile and tap Invite, or open the Promo tab to copy and share your unique referral link with friends.",
  },
  {
    id: "become-agent",
    categoryId: "other",
    question: "How to become an agent?",
    answer: "Register an account, complete verification in Security Center, and contact Official Support to activate agent perks.",
  },
  {
    id: "cashout-how",
    categoryId: "cashout",
    question: "How to withdraw cash?",
    answer: "You may withdraw cash by clicking 'Cashout' and input the correct bank card information.",
  },
  {
    id: "cashout-time",
    categoryId: "cashout",
    question: "How long does a withdrawal take?",
    answer: "Most withdrawals are processed within minutes after verification. Peak-hour bank settlements may take slightly longer.",
  },
  {
    id: "cashout-min",
    categoryId: "cashout",
    question: "What is the minimum withdrawal amount?",
    answer: "Minimum withdrawal limits depend on your selected payout method and are displayed inside Manage withdrawal.",
  },
  {
    id: "cashout-pending",
    categoryId: "cashout",
    question: "Why is my withdrawal still pending?",
    answer: "Pending requests may be undergoing routine security or bank verification. Contact Online Support with your record ID if delayed.",
  },
  {
    id: "reload-requirement",
    categoryId: "reload",
    question: "What is the requirement to reload and cash out?",
    answer: "After you've reloaded, you would need to generate valid bets in the games. Then, the cashout transaction can only be completed after the review for that order is passed.",
  },
  {
    id: "reload-bonus",
    categoryId: "reload",
    question: "How do I claim the +3% deposit bonus?",
    answer: "Open the Deposit tab and complete an eligible deposit. The +3% bonus applies automatically when the offer is active.",
  },
  {
    id: "reload-missing",
    categoryId: "reload",
    question: "What should I do if my deposit is not credited?",
    answer: "Wait a few minutes for gateway confirmation, then share your payment receipt with Official Support for manual verification.",
  },
  {
    id: "reload-methods",
    categoryId: "reload",
    question: "Which payment methods are supported?",
    answer: "Supported payment methods appear inside the Deposit screen and may vary by region and verification level.",
  },
  {
    id: "game-access",
    categoryId: "game",
    question: "Why can't I access the website?",
    answer: "Hello! Please click to enter the website to detect and change the route. The platform browser is recommended. Chrome and IE or Firefox are recommended. It is recommended that you use a browser to log in to our company's line detection network, and choose a line with a lower ms value to log in and try. For more questions, please contact online customer service. Thank you!",
  },
] as const;

export const NEWS_ITEMS: readonly MessageItem[] = [
  {
    id: "news-1",
    title: "Welcome Bonus Up to Rs 6,666",
    summary: "New members can unlock starter rewards immediately after completing registration and account verification.",
    timestamp: "Today, 10:30 AM",
    unread: true,
  },
  {
    id: "news-2",
    title: "Invite 1 Friend & Earn Rs 5,000",
    summary: "Share your referral link via WhatsApp, Facebook, or Telegram to qualify for referral bonus payouts.",
    timestamp: "Yesterday, 06:15 PM",
    unread: true,
  },
] as const;

export const NOTICE_ITEMS: readonly MessageItem[] = [
  {
    id: "notice-1",
    title: "Scheduled Maintenance Window",
    summary: "Brief system upgrades may occur during off-peak hours. Your account balance and records remain safe.",
    timestamp: "2 hours ago",
    unread: true,
  },
  {
    id: "notice-2",
    title: "Keep Your Login Details Private",
    summary: "Official staff will never ask for your password or verification code in private chat.",
    timestamp: "Yesterday",
  },
  {
    id: "notice-3",
    title: "Faster Support Channels Added",
    summary: "Reach our official team 24/7 via WhatsApp, Facebook, and Telegram listed under the Support tab.",
    timestamp: "2 days ago",
  },
] as const;

export const MARQUEE_ITEMS: readonly MessageItem[] = [
  {
    id: "marquee-1",
    title: "Deposit Bonus Active (+3%)",
    summary: "Enjoy an extra +3% reward on eligible deposits today. Check the Deposit tab for full details.",
    timestamp: "Live announcement",
  },
  {
    id: "marquee-2",
    title: "Official Channel Verification Reminder",
    summary: "Always verify handles inside Message Center > Support before messaging any account.",
    timestamp: "Pinned announcement",
  },
] as const;
