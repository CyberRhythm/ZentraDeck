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
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "Classic SSH",
  osSupportShort: "Native on OpenSSH 9.9+ (Ubuntu 25.04+/26.04 LTS, Debian 13, Fedora, Arch)",
  osSupportNote: "Works by default on Ubuntu 25+/26, Debian 13, Fedora & Arch. Leave off so older servers still connect automatically.",
  sshPqTooltipActive: (kex, ver) =>
    `Post-Quantum Hybrid SSH active (${kex})${ver ? ` · ${ver}` : ""}. Protected against Harvest-Now, Decrypt-Later attacks.`,
  sshPqTooltipClassic: (kex, ver) =>
    `Classic SSH (${kex})${ver ? ` · ${ver}` : ""}. Upgrade server to OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) for native Post-Quantum ML-KEM-768.`,
  requirePqLabel: "Post-Quantum Only (Strict Security)",
  requirePqDesc: "When enabled, only connects to servers that support Post-Quantum SSH.",
  requirePqWarn: "Only enable on modern servers (Ubuntu 25+/26, Debian 13, Fedora, Arch). Older servers like Ubuntu 24.04 will fail to connect.",
  chkSshPqTitle: "Post-Quantum SSH Readiness (ML-KEM-768)",
  chkSshPqWhy: "Hybrid mlkem768x25519-sha256 defends SSH traffic from future quantum decryption. Supported natively on OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch).",
  vaultV3Badge: "v3 · Post-Quantum CNSA 2.0",
  vault3FactorToggle: "3-Factor Post-Quantum Lock (ML-KEM-1024 + Password)",
  vault3FactorDesc: "Requires your .zdvault file + password + offline .zdkey recovery file to decrypt (NIST FIPS 203). Keep .zdkey on a separate USB/device.",
  vault3FactorRecommend: "Recommended for Cloud / Long-Term Backups",
  genKeypairBtn: "Generate ML-KEM-1024 Keypair (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `ML-KEM-1024 keypair generated · Fingerprint: ${fp}`,
  pickPubKeyBtn: "Select Public Key (.zdpub)",
  noPubKeySelected: "No .zdpub key selected — generate one or pick an existing .zdpub file",
  pickPrivKeyBtn: "Select Recovery Key (.zdkey)",
  noPrivKeySelected: "Required for this vault: select your .zdkey recovery key file",
  detectedV3Hybrid: "Detected: v3 Post-Quantum 3-Factor (ML-KEM-1024 + Password)",
  detectedV3Password: "Detected: v3 Post-Quantum CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Detected: Legacy v2 Vault (compatible — re-export to upgrade to v3 Post-Quantum)",
  detectedLegacyV1: "Detected: Legacy v1 Vault (compatible — re-export to upgrade to v3 Post-Quantum)",
  recoveryKeyRequiredHint: "This vault is sealed with 3-factor ML-KEM-1024 encryption. Select your matching .zdkey recovery file to unlock it.",
  upgradeToV3Notice: "Imported from legacy format. Tip: export a fresh .zdvault v3 backup for Post-Quantum protection.",
  errMissingRecoveryKey: "This vault requires your ML-KEM-1024 recovery key file (.zdkey).",
  vaultBannerV3: "v3 Post-Quantum Vault: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0), plus optional 3-factor NIST FIPS 203 ML-KEM-1024 keypair lock. 100% offline.",
};

const FA: PQStrings = {
  badgePqActive: "پسا‌کوانتومی · ML-KEM-768",
  badgeClassic: "SSH کلاسیک",
  osSupportShort: "پیش‌فرض در OpenSSH 9.9+ (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا، آرچ)",
  osSupportNote: "پیش‌فرض روی سرورهای جدید (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا و آرچ) کار می‌کند. اگر خاموش باشد، سرورهای قدیمی‌تر هم خودکار وصل می‌شوند.",
  sshPqTooltipActive: (kex, ver) =>
    `اتصال پسا‌کوانتومی هیبرید فعال است (${kex})${ver ? ` · ${ver}` : ""}. محافظت‌شده در برابر حملات ضبط‌امروز و رمزگشایی‌آینده.`,
  sshPqTooltipClassic: (kex, ver) =>
    `اتصال SSH کلاسیک (${kex})${ver ? ` · ${ver}` : ""}. برای پشتیبانی بومی پسا‌کوانتومی، سرور را به OpenSSH 9.9+ (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا یا آرچ) ارتقا دهید.`,
  requirePqLabel: "فقط اتصال پسا‌کوانتومی (امنیت حداکثری)",
  requirePqDesc: "اگر روشن باشد، فقط به سرورهایی وصل می‌شود که امنیت پسا‌کوانتومی دارند.",
  requirePqWarn: "فقط برای سرورهای جدید (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا، آرچ) روشن کنید؛ روی سرورهای قدیمی مثل اوبونتو ۲۴ اتصال برقرار نمی‌شود.",
  chkSshPqTitle: "آمادگی SSH پسا‌کوانتومی (ML-KEM-768)",
  chkSshPqWhy: "تبادل کلید هیبرید mlkem768x25519-sha256 ترافیک SSH را در برابر رمزگشایی کوانتومی آینده ایمن می‌کند. پیش‌فرض در OpenSSH 9.9+ (اوبونتو ۲۵ و ۲۶، دبیان ۱۳، فدورا، آرچ).",
  vaultV3Badge: "نسخه ۳ · پسا‌کوانتومی CNSA 2.0",
  vault3FactorToggle: "قفل سه‌جزئی پسا‌کوانتومی (ML-KEM-1024 + رمز عبور)",
  vault3FactorDesc: "برای بازگشایی، هر ۳ مورد لازم است: فایل .zdvault + رمز عبور + کلید بازیابی آفلاین .zdkey (استاندارد NIST FIPS 203). فایل .zdkey را در فلش یا دستگاه جداگانه نگه دارید.",
  vault3FactorRecommend: "پیشنهادی برای بکاپ کلود و بلندمدت",
  genKeypairBtn: "تولید جفت‌کلید ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `جفت‌کلید ML-KEM-1024 ساخته شد · اثرانگشت: ${fp}`,
  pickPubKeyBtn: "انتخاب کلید عمومی (.zdpub)",
  noPubKeySelected: "فایل .zdpub انتخاب نشده — یک جفت‌کلید بسازید یا کلید عمومی قبلی را انتخاب کنید",
  pickPrivKeyBtn: "انتخاب کلید بازیابی (.zdkey)",
  noPrivKeySelected: "الزامی برای این بکاپ: فایل کلید بازیابی .zdkey را انتخاب کنید",
  detectedV3Hybrid: "تشخیص فایل: نسخه ۳ پسا‌کوانتومی سه‌جزئی (ML-KEM-1024 + رمز عبور)",
  detectedV3Password: "تشخیص فایل: نسخه ۳ پسا‌کوانتومی CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "تشخیص فایل: نسخه ۲ قدیمی (سازگار — برای امنیت پسا‌کوانتومی مجدد با نسخه ۳ بکاپ بگیرید)",
  detectedLegacyV1: "تشخیص فایل: نسخه ۱ قدیمی (سازگار — برای امنیت پسا‌کوانتومی مجدد با نسخه ۳ بکاپ بگیرید)",
  recoveryKeyRequiredHint: "این فایل بکاپ با رمزنگاری سه‌جزئی ML-KEM-1024 قفل شده است. برای بازگشایی، فایل کلید بازیابی .zdkey متناظر را انتخاب کنید.",
  upgradeToV3Notice: "بکاپ قدیمی بازیابی شد. پیشنهاد: یک بکاپ جدید .zdvault v3 برای محافظت پسا‌کوانتومی بسازید.",
  errMissingRecoveryKey: "این فایل بکاپ نیازمند کلید بازیابی ML-KEM-1024 (فایل .zdkey) است.",
  vaultBannerV3: "خزانه پسا‌کوانتومی نسخه ۳: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (استاندارد CNSA 2.0) همراه با قفل سه‌جزئی اختیاری ML-KEM-1024. کاملاً آفلاین.",
};

const ZH: PQStrings = {
  badgePqActive: "后量子 · ML-KEM-768",
  badgeClassic: "经典 SSH",
  osSupportShort: "原生支持 OpenSSH 9.9+（Ubuntu 25+/26、Debian 13、Fedora、Arch）",
  osSupportNote: "默认支持较新系统（Ubuntu 25+/26、Debian 13、Fedora、Arch）。保持关闭可自动兼容旧版服务器。",
  sshPqTooltipActive: (kex, ver) =>
    `后量子混合 SSH 已启用（${kex}）${ver ? ` · ${ver}` : ""}，可抵御“先窃取、后解密”攻击。`,
  sshPqTooltipClassic: (kex, ver) =>
    `经典 SSH（${kex}）${ver ? ` · ${ver}` : ""}。升级至 OpenSSH 9.9+（Ubuntu 25+/26、Debian 13、Fedora、Arch）即可启用原生后量子 ML-KEM-768。`,
  requirePqLabel: "仅限后量子连接（严格安全）",
  requirePqDesc: "开启后，仅允许连接到支持后量子 SSH 的服务器。",
  requirePqWarn: "仅建议在较新服务器（Ubuntu 25+/26、Debian 13、Fedora、Arch）开启；Ubuntu 24.04 等旧系统将无法连接。",
  chkSshPqTitle: "后量子 SSH 就绪度（ML-KEM-768）",
  chkSshPqWhy: "混合密钥交换 mlkem768x25519-sha256 可防止未来量子计算解密 SSH 流量。OpenSSH 9.9+ 默认内置支持。",
  vaultV3Badge: "v3 · 后量子 CNSA 2.0",
  vault3FactorToggle: "三因素后量子锁定（ML-KEM-1024 + 密码）",
  vault3FactorDesc: "解密需同时提供 .zdvault 文件 + 密码 + 离线恢复密钥 .zdkey（NIST FIPS 203）。请将 .zdkey 存放在独立 U 盘或设备中。",
  vault3FactorRecommend: "推荐用于云端或长期备份",
  genKeypairBtn: "生成 ML-KEM-1024 密钥对（.zdpub + .zdkey）",
  genKeypairSuccess: (fp) => `已生成 ML-KEM-1024 密钥对 · 指纹：${fp}`,
  pickPubKeyBtn: "选择公钥（.zdpub）",
  noPubKeySelected: "未选择 .zdpub 公钥 — 请生成新密钥对或选择已有文件",
  pickPrivKeyBtn: "选择恢复密钥（.zdkey）",
  noPrivKeySelected: "此备份必需：请选择您的 .zdkey 恢复密钥文件",
  detectedV3Hybrid: "已识别：v3 后量子三因素备份（ML-KEM-1024 + 密码）",
  detectedV3Password: "已识别：v3 后量子 CNSA 2.0 备份（SHA-512 + Argon2id + AES-256-GCM）",
  detectedLegacyV2: "已识别：旧版 v2 备份（兼容 — 建议重新导出为 v3 后量子格式）",
  detectedLegacyV1: "已识别：旧版 v1 备份（兼容 — 建议重新导出为 v3 后量子格式）",
  recoveryKeyRequiredHint: "此备份采用三因素 ML-KEM-1024 加密，请选择对应的 .zdkey 恢复密钥以解锁。",
  upgradeToV3Notice: "已从旧格式导入。提示：建议重新导出为 .zdvault v3 以获得后量子保护。",
  errMissingRecoveryKey: "此备份需要您的 ML-KEM-1024 恢复密钥文件（.zdkey）。",
  vaultBannerV3: "v3 后量子保险库：HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM（CNSA 2.0），并支持可选三因素 NIST FIPS 203 ML-KEM-1024 锁定。100% 离线。",
};

const PT: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "SSH Clássico",
  osSupportShort: "Nativo no OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Funciona por padrão no Ubuntu 25+/26, Debian 13, Fedora e Arch. Deixe desativado para servidores antigos conectarem normalmente.",
  sshPqTooltipActive: (kex, ver) =>
    `SSH Híbrido Pós-Quântico ativo (${kex})${ver ? ` · ${ver}` : ""}. Protegido contra ataques de captura agora e descriptografia futura.`,
  sshPqTooltipClassic: (kex, ver) =>
    `SSH Clássico (${kex})${ver ? ` · ${ver}` : ""}. Atualize o servidor para OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) para ativar ML-KEM-768.`,
  requirePqLabel: "Somente Pós-Quântico (Segurança Estrita)",
  requirePqDesc: "Quando ativado, conecta apenas a servidores compatíveis com SSH Pós-Quântico.",
  requirePqWarn: "Ative apenas em servidores modernos (Ubuntu 25+/26, Debian 13, Fedora, Arch). Servidores antigos como Ubuntu 24.04 não conectarão.",
  chkSshPqTitle: "Prontidão SSH Pós-Quântico (ML-KEM-768)",
  chkSshPqWhy: "A troca híbrida mlkem768x25519-sha256 protege o tráfego SSH contra descriptografia quântica futura. Nativo no OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Pós-Quântico CNSA 2.0",
  vault3FactorToggle: "Bloqueio Pós-Quântico 3 Fatores (ML-KEM-1024 + Senha)",
  vault3FactorDesc: "Exige o arquivo .zdvault + senha + chave de recuperação offline .zdkey (NIST FIPS 203). Guarde o .zdkey em um USB ou dispositivo separado.",
  vault3FactorRecommend: "Recomendado para Nuvem e Backups Longos",
  genKeypairBtn: "Gerar Par de Chaves ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `Par ML-KEM-1024 gerado · Impressão digital: ${fp}`,
  pickPubKeyBtn: "Selecionar Chave Pública (.zdpub)",
  noPubKeySelected: "Nenhuma chave .zdpub selecionada — gere uma nova ou escolha um arquivo existente",
  pickPrivKeyBtn: "Selecionar Chave de Recuperação (.zdkey)",
  noPrivKeySelected: "Obrigatório para este cofre: selecione seu arquivo .zdkey",
  detectedV3Hybrid: "Detectado: v3 Pós-Quântico 3 Fatores (ML-KEM-1024 + Senha)",
  detectedV3Password: "Detectado: v3 Pós-Quântico CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Detectado: Cofre v2 legado (compatível — reexporte para atualizar para v3)",
  detectedLegacyV1: "Detectado: Cofre v1 legado (compatível — reexporte para atualizar para v3)",
  recoveryKeyRequiredHint: "Este cofre usa criptografia 3 fatores ML-KEM-1024. Selecione o arquivo .zdkey correspondente para desbloquear.",
  upgradeToV3Notice: "Importado de formato legado. Dica: exporte um novo backup .zdvault v3 para proteção Pós-Quântica.",
  errMissingRecoveryKey: "Este cofre exige seu arquivo de chave de recuperação ML-KEM-1024 (.zdkey).",
  vaultBannerV3: "Cofre Pós-Quântico v3: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) e bloqueio opcional 3 fatores ML-KEM-1024. 100% offline.",
};

const ES: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "SSH Clásico",
  osSupportShort: "Nativo en OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Funciona por defecto en Ubuntu 25+/26, Debian 13, Fedora y Arch. Déjalo desactivado para que los servidores antiguos sigan conectando.",
  sshPqTooltipActive: (kex, ver) =>
    `SSH Híbrido Poscuántico activo (${kex})${ver ? ` · ${ver}` : ""}. Protegido contra ataques de captura ahora y descifrado futuro.`,
  sshPqTooltipClassic: (kex, ver) =>
    `SSH Clásico (${kex})${ver ? ` · ${ver}` : ""}. Actualiza a OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) para activar ML-KEM-768 nativo.`,
  requirePqLabel: "Solo Poscuántico (Seguridad Estricta)",
  requirePqDesc: "Si se activa, solo se conecta a servidores compatibles con SSH Poscuántico.",
  requirePqWarn: "Actívalo solo en servidores modernos (Ubuntu 25+/26, Debian 13, Fedora, Arch). Servidores antiguos como Ubuntu 24.04 no podrán conectar.",
  chkSshPqTitle: "Preparación SSH Poscuántico (ML-KEM-768)",
  chkSshPqWhy: "El intercambio híbrido mlkem768x25519-sha256 protege el tráfico SSH frente al descifrado cuántico futuro. Nativo en OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Poscuántico CNSA 2.0",
  vault3FactorToggle: "Bloqueo Poscuántico 3 Factores (ML-KEM-1024 + Contraseña)",
  vault3FactorDesc: "Requiere el archivo .zdvault + contraseña + clave de recuperación offline .zdkey (NIST FIPS 203). Guarda .zdkey en un USB o dispositivo aparte.",
  vault3FactorRecommend: "Recomendado para Nube y Copias a Largo Plazo",
  genKeypairBtn: "Generar Par ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `Par ML-KEM-1024 generado · Huella: ${fp}`,
  pickPubKeyBtn: "Seleccionar Clave Pública (.zdpub)",
  noPubKeySelected: "No se seleccionó clave .zdpub — genera una nueva o elige un archivo existente",
  pickPrivKeyBtn: "Seleccionar Clave de Recuperación (.zdkey)",
  noPrivKeySelected: "Obligatorio para este archivo: selecciona tu archivo .zdkey",
  detectedV3Hybrid: "Detectado: v3 Poscuántico 3 Factores (ML-KEM-1024 + Contraseña)",
  detectedV3Password: "Detectado: v3 Poscuántico CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Detectado: Bóveda v2 antigua (compatible — reexporta para subir a v3)",
  detectedLegacyV1: "Detectado: Bóveda v1 antigua (compatible — reexporta para subir a v3)",
  recoveryKeyRequiredHint: "Esta bóveda está protegida con cifrado 3 factores ML-KEM-1024. Selecciona tu archivo .zdkey correspondiente.",
  upgradeToV3Notice: "Importado desde formato antiguo. Consejo: exporta una copia .zdvault v3 para protección Poscuántica.",
  errMissingRecoveryKey: "Esta bóveda requiere tu archivo de clave de recuperación ML-KEM-1024 (.zdkey).",
  vaultBannerV3: "Bóveda Poscuántica v3: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) + bloqueo opcional 3 factores ML-KEM-1024. 100% offline.",
};

const DE: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "Klassisches SSH",
  osSupportShort: "Nativ ab OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Funktioniert standardmäßig auf Ubuntu 25+/26, Debian 13, Fedora & Arch. Auslassen, damit ältere Server automatisch verbunden bleiben.",
  sshPqTooltipActive: (kex, ver) =>
    `Post-Quantum-Hybrid-SSH aktiv (${kex})${ver ? ` · ${ver}` : ""}. Geschützt gegen Harvest-Now-Decrypt-Later-Angriffe.`,
  sshPqTooltipClassic: (kex, ver) =>
    `Klassisches SSH (${kex})${ver ? ` · ${ver}` : ""}. Für natives Post-Quantum ML-KEM-768 auf OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) aktualisieren.`,
  requirePqLabel: "Nur Post-Quantum (Strikte Sicherheit)",
  requirePqDesc: "Wenn aktiviert, werden nur Verbindungen zu Post-Quantum-fähigen SSH-Servern zugelassen.",
  requirePqWarn: "Nur für moderne Server aktivieren (Ubuntu 25+/26, Debian 13, Fedora, Arch). Ältere Server wie Ubuntu 24.04 können sich nicht verbinden.",
  chkSshPqTitle: "Post-Quantum-SSH-Bereitschaft (ML-KEM-768)",
  chkSshPqWhy: "Hybrides mlkem768x25519-sha256 schützt SSH-Datenverkehr vor künftiger Quantenentschlüsselung. Nativ ab OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Post-Quantum CNSA 2.0",
  vault3FactorToggle: "3-Faktor-Post-Quantum-Sperre (ML-KEM-1024 + Passwort)",
  vault3FactorDesc: "Zur Entschlüsselung sind .zdvault-Datei + Passwort + Offline-Wiederherstellungsschlüssel .zdkey nötig (NIST FIPS 203). Bewahren Sie .zdkey getrennt auf.",
  vault3FactorRecommend: "Empfohlen für Cloud- & Langzeit-Backups",
  genKeypairBtn: "ML-KEM-1024-Schlüsselpaar erstellen (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `ML-KEM-1024-Schlüsselpaar erstellt · Fingerabdruck: ${fp}`,
  pickPubKeyBtn: "Öffentlichen Schlüssel wählen (.zdpub)",
  noPubKeySelected: "Keine .zdpub-Datei gewählt — erstellen Sie ein Paar oder wählen Sie eine Datei",
  pickPrivKeyBtn: "Wiederherstellungsschlüssel wählen (.zdkey)",
  noPrivKeySelected: "Für diesen Tresor erforderlich: .zdkey-Datei auswählen",
  detectedV3Hybrid: "Erkannt: v3 Post-Quantum 3-Faktor (ML-KEM-1024 + Passwort)",
  detectedV3Password: "Erkannt: v3 Post-Quantum CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Erkannt: Älterer v2-Tresor (kompatibel — für v3-Schutz neu exportieren)",
  detectedLegacyV1: "Erkannt: Älterer v1-Tresor (kompatibel — für v3-Schutz neu exportieren)",
  recoveryKeyRequiredHint: "Dieser Tresor ist mit 3-Faktor-ML-KEM-1024 gesichert. Wählen Sie die passende .zdkey-Datei zum Entsperren.",
  upgradeToV3Notice: "Aus altem Format importiert. Tipp: Erstellen Sie ein neues .zdvault-v3-Backup für Post-Quantum-Schutz.",
  errMissingRecoveryKey: "Dieser Tresor erfordert Ihre ML-KEM-1024-Wiederherstellungsdatei (.zdkey).",
  vaultBannerV3: "v3 Post-Quantum-Tresor: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) sowie optionale 3-Faktor-ML-KEM-1024-Sperre. 100% offline.",
};

const FR: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "SSH Classique",
  osSupportShort: "Natif sur OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Fonctionne par défaut sur Ubuntu 25+/26, Debian 13, Fedora et Arch. Laissez désactivé pour connecter automatiquement les serveurs plus anciens.",
  sshPqTooltipActive: (kex, ver) =>
    `SSH Hybride Post-Quantique actif (${kex})${ver ? ` · ${ver}` : ""}. Protégé contre la collecte aujourd'hui et le déchiffrement futur.`,
  sshPqTooltipClassic: (kex, ver) =>
    `SSH Classique (${kex})${ver ? ` · ${ver}` : ""}. Passez à OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) pour activer ML-KEM-768 natif.`,
  requirePqLabel: "Post-Quantique uniquement (Sécurité stricte)",
  requirePqDesc: "Si activé, se connecte uniquement aux serveurs compatibles SSH Post-Quantique.",
  requirePqWarn: "Activez uniquement sur les serveurs récents (Ubuntu 25+/26, Debian 13, Fedora, Arch). Les anciens serveurs comme Ubuntu 24.04 seront refusés.",
  chkSshPqTitle: "Compatibilité SSH Post-Quantique (ML-KEM-768)",
  chkSshPqWhy: "L'échange hybride mlkem768x25519-sha256 protège le trafic SSH contre le déchiffrement quantique futur. Natif sur OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Post-Quantique CNSA 2.0",
  vault3FactorToggle: "Verrou Post-Quantique 3 Facteurs (ML-KEM-1024 + Mot de passe)",
  vault3FactorDesc: "Nécessite le fichier .zdvault + mot de passe + clé de récupération hors ligne .zdkey (NIST FIPS 203). Gardez .zdkey sur une clé USB séparée.",
  vault3FactorRecommend: "Recommandé pour Cloud et Sauvegardes Longues",
  genKeypairBtn: "Générer une paire ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `Paire ML-KEM-1024 générée · Empreinte : ${fp}`,
  pickPubKeyBtn: "Choisir la clé publique (.zdpub)",
  noPubKeySelected: "Aucune clé .zdpub sélectionnée — générez-en une ou choisissez un fichier existant",
  pickPrivKeyBtn: "Choisir la clé de récupération (.zdkey)",
  noPrivKeySelected: "Requis pour ce coffre : sélectionnez votre fichier .zdkey",
  detectedV3Hybrid: "Détecté : v3 Post-Quantique 3 Facteurs (ML-KEM-1024 + Mot de passe)",
  detectedV3Password: "Détecté : v3 Post-Quantique CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Détecté : Ancien coffre v2 (compatible — réexportez en v3 Post-Quantique)",
  detectedLegacyV1: "Détecté : Ancien coffre v1 (compatible — réexportez en v3 Post-Quantique)",
  recoveryKeyRequiredHint: "Ce coffre est chiffré en 3 facteurs ML-KEM-1024. Sélectionnez le fichier .zdkey correspondant pour le déverrouiller.",
  upgradeToV3Notice: "Importé depuis un ancien format. Conseil : exportez une sauvegarde .zdvault v3 pour la protection Post-Quantique.",
  errMissingRecoveryKey: "Ce coffre nécessite votre fichier de clé de récupération ML-KEM-1024 (.zdkey).",
  vaultBannerV3: "Coffre Post-Quantique v3 : HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) + verrou 3 facteurs ML-KEM-1024 en option. 100% hors ligne.",
};

const JA: PQStrings = {
  badgePqActive: "耐量子 · ML-KEM-768",
  badgeClassic: "従来 SSH",
  osSupportShort: "OpenSSH 9.9+ で標準対応（Ubuntu 25+/26、Debian 13、Fedora、Arch）",
  osSupportNote: "Ubuntu 25+/26、Debian 13、Fedora、Arch では標準で動作します。オフのままにすると古いサーバーにも自動接続できます。",
  sshPqTooltipActive: (kex, ver) =>
    `耐量子ハイブリッド SSH 有効（${kex}）${ver ? ` · ${ver}` : ""}。将来の量子復号（HNDL）攻撃から保護されています。`,
  sshPqTooltipClassic: (kex, ver) =>
    `従来 SSH（${kex}）${ver ? ` · ${ver}` : ""}。OpenSSH 9.9+（Ubuntu 25+/26、Debian 13、Fedora、Arch）へ更新すると ML-KEM-768 が有効になります。`,
  requirePqLabel: "耐量子 SSH のみ許可（厳格セキュリティ）",
  requirePqDesc: "有効にすると、耐量子 SSH に対応したサーバーにのみ接続します。",
  requirePqWarn: "新しいサーバー（Ubuntu 25+/26、Debian 13、Fedora、Arch）でのみ有効にしてください。Ubuntu 24.04 など古いサーバーには接続できません。",
  chkSshPqTitle: "耐量子 SSH 対応状況（ML-KEM-768）",
  chkSshPqWhy: "ハイブリッド鍵交換 mlkem768x25519-sha256 は将来の量子コンピュータによる解読から SSH 通信を守ります。OpenSSH 9.9+ で標準対応。",
  vaultV3Badge: "v3 · 耐量子 CNSA 2.0",
  vault3FactorToggle: "3要素耐量子ロック（ML-KEM-1024 + パスワード）",
  vault3FactorDesc: "復号には .zdvault ファイル + パスワード + オフライン復旧キー .zdkey の3つが必要です（NIST FIPS 203）。.zdkey は別の USB 等に保管してください。",
  vault3FactorRecommend: "クラウド・長期バックアップ推奨",
  genKeypairBtn: "ML-KEM-1024 キーペアを生成（.zdpub + .zdkey）",
  genKeypairSuccess: (fp) => `ML-KEM-1024 キーペアを生成しました · フィンガープリント: ${fp}`,
  pickPubKeyBtn: "公開鍵を選択（.zdpub）",
  noPubKeySelected: ".zdpub が未選択です — 新規生成するか既存のファイルを選択してください",
  pickPrivKeyBtn: "復旧キーを選択（.zdkey）",
  noPrivKeySelected: "このバックアップには必須です：.zdkey ファイルを選択してください",
  detectedV3Hybrid: "検出：v3 耐量子3要素（ML-KEM-1024 + パスワード）",
  detectedV3Password: "検出：v3 耐量子 CNSA 2.0（SHA-512 + Argon2id + AES-256-GCM）",
  detectedLegacyV2: "検出：旧 v2 ボールト（互換あり — v3 耐量子形式で再エクスポート推奨）",
  detectedLegacyV1: "検出：旧 v1 ボールト（互換あり — v3 耐量子形式で再エクスポート推奨）",
  recoveryKeyRequiredHint: "このボールトは3要素 ML-KEM-1024 で暗号化されています。対応する .zdkey 復旧キーを選択してください。",
  upgradeToV3Notice: "旧形式からインポートしました。ヒント：耐量子保護のため新しい .zdvault v3 をエクスポートしてください。",
  errMissingRecoveryKey: "このボールトの復号には ML-KEM-1024 復旧キー（.zdkey）が必要です。",
  vaultBannerV3: "v3 耐量子ボールト：HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM（CNSA 2.0）および任意の3要素 ML-KEM-1024 ロック。完全オフライン。",
};

const RU: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "Классический SSH",
  osSupportShort: "Встроено в OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Работает по умолчанию на Ubuntu 25+/26, Debian 13, Fedora и Arch. Оставьте выключенным, чтобы старые серверы подключались автоматически.",
  sshPqTooltipActive: (kex, ver) =>
    `Гибридный постквантовый SSH активен (${kex})${ver ? ` · ${ver}` : ""}. Защита от перехвата с будущей расшифровкой.`,
  sshPqTooltipClassic: (kex, ver) =>
    `Классический SSH (${kex})${ver ? ` · ${ver}` : ""}. Обновите сервер до OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) для ML-KEM-768.`,
  requirePqLabel: "Только постквантовый SSH (строгий режим)",
  requirePqDesc: "При включении подключение разрешено только к серверам с поддержкой постквантового SSH.",
  requirePqWarn: "Включайте только для новых серверов (Ubuntu 25+/26, Debian 13, Fedora, Arch). Старые серверы вроде Ubuntu 24.04 не подключатся.",
  chkSshPqTitle: "Готовность к постквантовому SSH (ML-KEM-768)",
  chkSshPqWhy: "Гибридный обмен mlkem768x25519-sha256 защищает SSH-трафик от будущей квантовой расшифровки. Встроен в OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Постквантовый CNSA 2.0",
  vault3FactorToggle: "3-факторный постквантовый замок (ML-KEM-1024 + пароль)",
  vault3FactorDesc: "Для расшифровки нужны файл .zdvault + пароль + офлайн-ключ восстановления .zdkey (NIST FIPS 203). Храните .zdkey отдельно (на USB).",
  vault3FactorRecommend: "Рекомендуется для облака и долгих бэкапов",
  genKeypairBtn: "Создать пару ключей ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `Ключи ML-KEM-1024 созданы · Отпечаток: ${fp}`,
  pickPubKeyBtn: "Выбрать публичный ключ (.zdpub)",
  noPubKeySelected: "Файл .zdpub не выбран — создайте пару ключей или выберите существующий",
  pickPrivKeyBtn: "Выбрать ключ восстановления (.zdkey)",
  noPrivKeySelected: "Обязательно для этого архива: выберите файл .zdkey",
  detectedV3Hybrid: "Обнаружено: v3 постквантовый 3-факторный (ML-KEM-1024 + пароль)",
  detectedV3Password: "Обнаружено: v3 постквантовый CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Обнаружено: старый формат v2 (совместим — пересохраните в v3)",
  detectedLegacyV1: "Обнаружено: старый формат v1 (совместим — пересохраните в v3)",
  recoveryKeyRequiredHint: "Этот архив защищен 3-факторным ML-KEM-1024. Выберите соответствующий файл .zdkey для открытия.",
  upgradeToV3Notice: "Импортировано из старого формата. Совет: создайте новый бэкап .zdvault v3 для постквантовой защиты.",
  errMissingRecoveryKey: "Для этого архива требуется файл ключа восстановления ML-KEM-1024 (.zdkey).",
  vaultBannerV3: "Постквантовое хранилище v3: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) и опциональный 3-факторный замок ML-KEM-1024. 100% офлайн.",
};

const KO: PQStrings = {
  badgePqActive: "양자내성 · ML-KEM-768",
  badgeClassic: "클래식 SSH",
  osSupportShort: "OpenSSH 9.9+ 기본 지원 (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Ubuntu 25+/26, Debian 13, Fedora, Arch에서 기본 작동합니다. 꺼두면 구형 서버도 자동으로 연결됩니다.",
  sshPqTooltipActive: (kex, ver) =>
    `양자내성 하이브리드 SSH 활성 (${kex})${ver ? ` · ${ver}` : ""}. 선 수집 후 해독(HNDL) 공격을 방어합니다.`,
  sshPqTooltipClassic: (kex, ver) =>
    `클래식 SSH (${kex})${ver ? ` · ${ver}` : ""}. OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)로 업그레이드하면 ML-KEM-768이 활성화됩니다.`,
  requirePqLabel: "양자내성 SSH 전용 (엄격 보안)",
  requirePqDesc: "켜면 양자내성 SSH를 지원하는 서버에만 연결합니다.",
  requirePqWarn: "최신 서버(Ubuntu 25+/26, Debian 13, Fedora, Arch)에서만 켜세요. Ubuntu 24.04 등 구형 서버는 연결되지 않습니다.",
  chkSshPqTitle: "양자내성 SSH 준비 상태 (ML-KEM-768)",
  chkSshPqWhy: "하이브리드 mlkem768x25519-sha256은 미래 양자 컴퓨팅 해독으로부터 SSH 트래픽을 보호합니다. OpenSSH 9.9+ 기본 지원.",
  vaultV3Badge: "v3 · 양자내성 CNSA 2.0",
  vault3FactorToggle: "3요소 양자내성 잠금 (ML-KEM-1024 + 비밀번호)",
  vault3FactorDesc: "복호화 시 .zdvault 파일 + 비밀번호 + 오프라인 복구 키 .zdkey가 모두 필요합니다 (NIST FIPS 203). .zdkey는 별도 USB 등에 보관하세요.",
  vault3FactorRecommend: "클라우드 및 장기 백업 권장",
  genKeypairBtn: "ML-KEM-1024 키 쌍 생성 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `ML-KEM-1024 키 쌍 생성됨 · 지문: ${fp}`,
  pickPubKeyBtn: "공개 키 선택 (.zdpub)",
  noPubKeySelected: ".zdpub 키가 선택되지 않음 — 새로 생성하거나 기존 파일을 선택하세요",
  pickPrivKeyBtn: "복구 키 선택 (.zdkey)",
  noPrivKeySelected: "이 백업에 필수: .zdkey 복구 키 파일을 선택하세요",
  detectedV3Hybrid: "감지됨: v3 양자내성 3요소 (ML-KEM-1024 + 비밀번호)",
  detectedV3Password: "감지됨: v3 양자내성 CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "감지됨: 구형 v2 백업 (호환됨 — v3로 다시 내보내기 권장)",
  detectedLegacyV1: "감지됨: 구형 v1 백업 (호환됨 — v3로 다시 내보내기 권장)",
  recoveryKeyRequiredHint: "이 백업은 3요소 ML-KEM-1024로 암호화되어 있습니다. 일치하는 .zdkey 복구 키 파일을 선택하세요.",
  upgradeToV3Notice: "구형 형식에서 가져왔습니다. 팁: 양자내성 보호를 위해 새 .zdvault v3 백업을 내보내세요.",
  errMissingRecoveryKey: "이 백업은 ML-KEM-1024 복구 키 파일(.zdkey)이 필요합니다.",
  vaultBannerV3: "v3 양자내성 볼트: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) 및 선택형 3요소 ML-KEM-1024 잠금. 100% 오프라인.",
};

const ID: PQStrings = {
  badgePqActive: "PQ · ML-KEM-768",
  badgeClassic: "SSH Klasik",
  osSupportShort: "Bawaan OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch)",
  osSupportNote: "Berjalan otomatis di Ubuntu 25+/26, Debian 13, Fedora & Arch. Biarkan nonaktif agar server lama tetap bisa terhubung.",
  sshPqTooltipActive: (kex, ver) =>
    `SSH Hibrida Pasca-Kuantum aktif (${kex})${ver ? ` · ${ver}` : ""}. Terlindungi dari serangan rekam sekarang, dekripsi nanti.`,
  sshPqTooltipClassic: (kex, ver) =>
    `SSH Klasik (${kex})${ver ? ` · ${ver}` : ""}. Perbarui ke OpenSSH 9.9+ (Ubuntu 25+/26, Debian 13, Fedora, Arch) untuk ML-KEM-768 bawaan.`,
  requirePqLabel: "Khusus Pasca-Kuantum (Keamanan Ketat)",
  requirePqDesc: "Jika aktif, hanya terhubung ke server yang mendukung SSH Pasca-Kuantum.",
  requirePqWarn: "Aktifkan hanya untuk server baru (Ubuntu 25+/26, Debian 13, Fedora, Arch). Server lama seperti Ubuntu 24.04 akan gagal terhubung.",
  chkSshPqTitle: "Kesiapan SSH Pasca-Kuantum (ML-KEM-768)",
  chkSshPqWhy: "Pertukaran hibrida mlkem768x25519-sha256 melindungi trafik SSH dari dekripsi kuantum masa depan. Bawaan OpenSSH 9.9+.",
  vaultV3Badge: "v3 · Pasca-Kuantum CNSA 2.0",
  vault3FactorToggle: "Kunci Pasca-Kuantum 3 Faktor (ML-KEM-1024 + Kata Sandi)",
  vault3FactorDesc: "Dekripsi butuh file .zdvault + kata sandi + kunci pemulihan offline .zdkey (NIST FIPS 203). Simpan .zdkey di USB atau perangkat terpisah.",
  vault3FactorRecommend: "Disarankan untuk Cloud & Backup Jangka Panjang",
  genKeypairBtn: "Buat Pasangan Kunci ML-KEM-1024 (.zdpub + .zdkey)",
  genKeypairSuccess: (fp) => `Pasangan kunci ML-KEM-1024 dibuat · Sidik jari: ${fp}`,
  pickPubKeyBtn: "Pilih Kunci Publik (.zdpub)",
  noPubKeySelected: "Belum ada kunci .zdpub — buat baru atau pilih file yang sudah ada",
  pickPrivKeyBtn: "Pilih Kunci Pemulihan (.zdkey)",
  noPrivKeySelected: "Wajib untuk brankas ini: pilih file kunci .zdkey Anda",
  detectedV3Hybrid: "Terdeteksi: v3 Pasca-Kuantum 3 Faktor (ML-KEM-1024 + Kata Sandi)",
  detectedV3Password: "Terdeteksi: v3 Pasca-Kuantum CNSA 2.0 (SHA-512 + Argon2id + AES-256-GCM)",
  detectedLegacyV2: "Terdeteksi: Brankas v2 lama (kompatibel — ekspor ulang ke v3)",
  detectedLegacyV1: "Terdeteksi: Brankas v1 lama (kompatibel — ekspor ulang ke v3)",
  recoveryKeyRequiredHint: "Brankas ini dikunci dengan enkripsi 3 faktor ML-KEM-1024. Pilih file .zdkey yang sesuai untuk membukanya.",
  upgradeToV3Notice: "Diimpor dari format lama. Tips: ekspor backup .zdvault v3 baru untuk perlindungan Pasca-Kuantum.",
  errMissingRecoveryKey: "Brankas ini memerlukan file kunci pemulihan ML-KEM-1024 (.zdkey).",
  vaultBannerV3: "Brankas Pasca-Kuantum v3: HMAC-SHA512 + Argon2id + HKDF-SHA512 + AES-256-GCM (CNSA 2.0) + kunci 3 faktor ML-KEM-1024 opsional. 100% offline.",
};

const PQ_MAP: Record<string, PQStrings> = {
  en: EN,
  fa: FA,
  zh: ZH,
  pt: PT,
  es: ES,
  de: DE,
  fr: FR,
  ja: JA,
  ru: RU,
  ko: KO,
  id: ID,
};

export function getPQStrings(lang: string): PQStrings {
  return PQ_MAP[lang] || EN;
}