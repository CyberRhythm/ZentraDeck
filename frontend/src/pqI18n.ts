export interface PQStrings {
  badgePqActive: string;
  badgeClassic: string;
  osSupportShort: string;
  osSupportNote: string;
  sshPqTooltipActive: (kex: string, ver: string) => string;
  sshPqTooltipClassic: (kex: string, ver: string) => string;
  requirePqLabel: string;
  requirePqDesc: string;
  requirePqWarn: string;
  chkSshPqTitle: string;
  chkSshPqWhy: string;
  vaultV3Badge: string;
  vault3FactorToggle: string;
  vault3FactorDesc: string;
  vault3FactorRecommend: string;
  genKeypairBtn: string;
  genKeypairSuccess: (fp: string) => string;
  pickPubKeyBtn: string;
  noPubKeySelected: string;
  pickPrivKeyBtn: string;
  noPrivKeySelected: string;
  detectedV3Hybrid: string;
  detectedV3Password: string;
  detectedLegacyV2: string;
  detectedLegacyV1: string;
  recoveryKeyRequiredHint: string;
  upgradeToV3Notice: string;
  errMissingRecoveryKey: string;
  vaultBannerV3: string;
}

const EN: PQStrings = {
  badgePqActive: 'PQ · ML-KEM-768',
  badgeClassic: 'Classic SSH',
  osSupportShort: 'Native on OpenSSH 9.9+ (Ubuntu 25.04+/26.04 LTS, Debian 13, Fedora, Arch)',
  osSupportNote: 'Works by default on Ubuntu 25+/26, Debian 13, Fedora & Arch. Leave off so older servers still connect automatically.',
  sshPqTooltipActive: (kex, ver) =>
    `Post-Quantum Hybrid SSH active (${kex})${ver ? ` · ${ver}` : ''}. Protected against Harvest-Now, Decrypt-Later attacks.`,
  sshPqTooltipClassic: (kex, ver) =>
    `Classic SSH (${kex})${ver ? ` · ${ver}` : ''}. Upgrade server to OpenSSH 9.9+ (Ubuntu 25.04+/26.04 LTS, Debian 13, Fedora, Arch) for native Post-Quantum ML-KEM-768.`,
  requirePqLabel: 'Post-Quantum Only (Strict Security)',
  requirePqDesc: 'When enabled, only connects to servers that support Post-Quantum SSH.',
  requirePqWarn: 'Only enable on modern servers (Ubuntu 25+/26, Debian 13, Fedora, Arch). Older servers like Ubuntu 24.04 will fail to connect.',
  chkSshPqTitle: 'Post-Quantum SSH Readiness (ML-KEM-768)',
  chkSshPqWhy:
    'Hybrid mlkem768x25519-sha256 defends SSH traffic from future quantum decryption. Supported natively on OpenSSH 9.9+ (Ubuntu 25.04+/26.04 LTS, Debian 13, Fedora, Arch).',
  vaultV3Badge: 'v3 · Post-Quantum CNSA 2.0',
  vault3FactorToggle: '3-Factor Post-Quantum Lock (ML-KEM-1024 + Password)',
  vault3FactorDesc:
    'Requires your .zdvault file + password + offline .zdkey recovery file to decrypt (NIST FIPS 203). Keep .zdkey on a separate USB/device.',
  vault3FactorRecommend: 'Recommended for Cloud / Long-Term Backups',
  genKeypairBtn: 'Generate ML-KEM-1024 Keypair (.zdpub + .zdkey)',
  genKeypairSuccess: (fp) => `ML-KEM-1024 keypair generated · Fingerprint: ${fp}`,
  pickPubKeyBtn: 'Select Public Key (.zdpub)',
  noPubKeySelected: 'No .zdpub key selected — generate one or pick an existing .zdpub file',
  pickPrivKeyBtn: 'Select Recovery Key (.zdkey)',
  noPrivKeySelected: 'Required for this vault: select your .zdkey recovery key file',
  detectedV3Hybrid: 'Detected: v3 Post-Quantum 3-Factor (ML-KEM-1024 + Password)',
  detectedV3Password: 'Detected: v3 Post-Quantum CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)',
  detectedLegacyV2: 'Detected: Legacy v2 Vault (compatible — re-export to upgrade to v3 Post-Quantum)',
  detectedLegacyV1: 'Detected: Legacy v1 Vault (compatible — re-export to upgrade to v3 Post-Quantum)',
  recoveryKeyRequiredHint:
    'This vault is sealed with 3-factor ML-KEM-1024 encryption. Select your matching .zdkey recovery file to unlock it.',
  upgradeToV3Notice: 'Imported from legacy format. Tip: export a fresh .zdvault v3 backup for Post-Quantum protection.',
  errMissingRecoveryKey: 'This vault requires your ML-KEM-1024 recovery key file (.zdkey).',
  vaultBannerV3:
    'v3 Post-Quantum Vault: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0), plus optional 3-factor NIST FIPS 203 ML-KEM-1024 keypair lock. 100% offline.',
};

const FA: PQStrings = {
  badgePqActive: 'پسا‌کوانتومی · ML-KEM-768',
  badgeClassic: 'SSH کلاسیک',
  osSupportShort: 'پیش‌فرض در OpenSSH 9.9+ (اوبونتو 25.04+/26.04 LTS، دبیان 13، فدورا، آرچ)',
  osSupportNote: 'پیش‌فرض روی سرورهای جدید (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا و آرچ) کار می‌کند. اگر خاموش باشد، سرورهای قدیمی‌تر هم خودکار وصل می‌شوند.',
  sshPqTooltipActive: (kex, ver) =>
    `اتصال پسا‌کوانتومی هیبرید فعال است (${kex})${ver ? ` · ${ver}` : ''}. محافظت‌شده در برابر حملات ضبط‌امروز و رمزگشایی‌آینده.`,
  sshPqTooltipClassic: (kex, ver) =>
    `اتصال SSH کلاسیک (${kex})${ver ? ` · ${ver}` : ''}. برای پشتیبانی بومی پسا‌کوانتومی، سرور را به OpenSSH 9.9+ (اوبونتو 25.04+/26.04 LTS، دبیان 13، فدورا یا آرچ) ارتقا دهید.`,
  requirePqLabel: 'فقط اتصال پسا‌کوانتومی (امنیت حداکثری)',
  requirePqDesc: 'اگر روشن باشد، فقط به سرورهایی وصل می‌شود که امنیت پسا‌کوانتومی دارند.',
  requirePqWarn: 'فقط برای سرورهای جدید (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا، آرچ) روشن کنید؛ روی سرورهای قدیمی مثل اوبونتو ۲۴ اتصال برقرار نمی‌شود.',
  chkSshPqTitle: 'آمادگی SSH پسا‌کوانتومی (ML-KEM-768)',
  chkSshPqWhy:
    'تبادل کلید هیبرید mlkem768x25519-sha256 ترافیک SSH را در برابر رمزگشایی کوانتومی آینده ایمن می‌کند. پیش‌فرض در OpenSSH 9.9+ (Ubuntu 25.04+/26.04 LTS، Debian 13، Fedora، Arch).',
  vaultV3Badge: 'نسخه ۳ · پسا‌کوانتومی CNSA 2.0',
  vault3FactorToggle: 'قفل سه‌جزئی پسا‌کوانتومی (ML-KEM-1024 + رمز عبور)',
  vault3FactorDesc:
    'برای بازگشایی، هر ۳ مورد لازم است: فایل .zdvault + رمز عبور + کلید بازیابی آفلاین .zdkey (استاندارد NIST FIPS 203). فایل .zdkey را در فلش یا دستگاه جداگانه نگه دارید.',
  vault3FactorRecommend: 'پیشنهادی برای بکاپ کلود و بلندمدت',
  genKeypairBtn: 'تولید جفت‌کلید ML-KEM-1024 (.zdpub + .zdkey)',
  genKeypairSuccess: (fp) => `جفت‌کلید ML-KEM-1024 ساخته شد · اثرانگشت: ${fp}`,
  pickPubKeyBtn: 'انتخاب کلید عمومی (.zdpub)',
  noPubKeySelected: 'فایل .zdpub انتخاب نشده — یک جفت‌کلید بسازید یا کلید عمومی قبلی را انتخاب کنید',
  pickPrivKeyBtn: 'انتخاب کلید بازیابی (.zdkey)',
  noPrivKeySelected: 'الزامی برای این بکاپ: فایل کلید بازیابی .zdkey را انتخاب کنید',
  detectedV3Hybrid: 'تشخیص فایل: نسخه ۳ پسا‌کوانتومی سه‌جزئی (ML-KEM-1024 + رمز عبور)',
  detectedV3Password: 'تشخیص فایل: نسخه ۳ پسا‌کوانتومی CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)',
  detectedLegacyV2: 'تشخیص فایل: نسخه ۲ قدیمی (سازگار — برای امنیت پسا‌کوانتومی مجدد با نسخه ۳ بکاپ بگیرید)',
  detectedLegacyV1: 'تشخیص فایل: نسخه ۱ قدیمی (سازگار — برای امنیت پسا‌کوانتومی مجدد با نسخه ۳ بکاپ بگیرید)',
  recoveryKeyRequiredHint:
    'این فایل بکاپ با رمزنگاری سه‌جزئی ML-KEM-1024 قفل شده است. برای بازگشایی، فایل کلید بازیابی .zdkey متناظر را انتخاب کنید.',
  upgradeToV3Notice: 'بکاپ قدیمی بازیابی شد. پیشنهاد: یک بکاپ جدید .zdvault v3 برای محافظت پسا‌کوانتومی بسازید.',
  errMissingRecoveryKey: 'این فایل بکاپ نیازمند کلید بازیابی ML-KEM-1024 (فایل .zdkey) است.',
  vaultBannerV3:
    'خزانه پسا‌کوانتومی نسخه ۳: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (استاندارد CNSA 2.0) همراه با قفل سه‌جزئی اختیاری ML-KEM-1024. کاملاً آفلاین.',
};

export function getPQStrings(lang: string): PQStrings {
  return lang === 'fa' ? FA : EN;
}
