export interface DockerComposeStrings {
  subtabAppStore: string;
  subtabStacks: string;
  // Install Docker
  installDockerTitle: string;
  installDockerDesc: string;
  installDockerBtn: string;
  installingDocker: string;
  // App Store
  appStoreSearch: string;
  installBtn: string;
  deployTitle: string;
  stackNameLabel: string;
  deployDirHint: string;
  yamlPreview: string;
  editYamlBeforeDeploy: string;
  deployNow: string;
  deploying: string;
  recommendedRam: string;
  defaultPorts: string;
  noAppsMatch: string;
  // Stacks & Compose Editor
  noStacks: string;
  managedBadge: string;
  externalBadge: string;
  statusRunning: string;
  statusPartial: string;
  statusStopped: string;
  pullRecreate: string;
  pullRecreateTitle: string;
  pullRecreateDesc: string;
  editCompose: string;
  startUp: string;
  restartStack: string;
  stopStack: string;
  removeStack: string;
  removeStackTitle: string;
  removeStackDesc: string;
  removeStackDir: string;
  removeStackVolumes: string;
  saveOnly: string;
  saveAndApply: string;
  saving: string;
  applying: string;
  yamlEditorTitle: string;
  copyYaml: string;
  copied: string;
  commandPreview: string;
  confirm: string;
  cancel: string;
  containersCount: string;
  refresh: string;
  toastDeployed: string;
  toastPullRecreate: string;
  toastStarted: string;
  toastRestarted: string;
  toastStopped: string;
  toastRemoved: string;
  toastSaved: string;
  toastSavedApplied: string;
  toastDockerInstalled: string;
  toastActionFailed: string;
}

const EN: DockerComposeStrings = {
  subtabAppStore: 'App Store',
  subtabStacks: 'Compose Stacks',
  installDockerTitle: 'Docker Engine is not installed',
  installDockerDesc: 'Install Docker Engine and Docker Compose plugin automatically via the official Docker script over SSH.',
  installDockerBtn: '1-Click Install Docker',
  installingDocker: 'Installing Docker...',
  appStoreSearch: 'Search 1-click Docker apps (e.g. nginx, postgres, uptime, n8n)...',
  installBtn: 'Install',
  deployTitle: 'Deploy Docker App',
  stackNameLabel: 'Stack Name',
  deployDirHint: 'Deployed as a clean Docker Compose stack inside /opt/zentradeck-stacks/<name>',
  yamlPreview: 'docker-compose.yml',
  editYamlBeforeDeploy: 'Customize YAML',
  deployNow: 'Deploy Stack',
  deploying: 'Deploying...',
  recommendedRam: 'RAM',
  defaultPorts: 'Ports',
  noAppsMatch: 'No apps match your search.',
  noStacks: 'No Docker Compose stacks found on this server yet. Deploy one from the App Store!',
  managedBadge: 'ZentraDeck',
  externalBadge: 'External',
  statusRunning: 'Running',
  statusPartial: 'Partial',
  statusStopped: 'Stopped',
  pullRecreate: 'Pull & Recreate',
  pullRecreateTitle: 'Pull Latest Images & Recreate Stack',
  pullRecreateDesc: 'Pulls updated images for all services in this stack and recreates containers with minimal downtime.',
  editCompose: 'Edit YAML',
  startUp: 'Up',
  restartStack: 'Restart',
  stopStack: 'Stop',
  removeStack: 'Remove',
  removeStackTitle: 'Remove Compose Stack',
  removeStackDesc: 'Stops and removes all containers and networks defined in this Compose stack.',
  removeStackDir: 'Also delete stack folder & docker-compose.yml',
  removeStackVolumes: 'Also delete named & anonymous volumes (-v)',
  saveOnly: 'Save YAML',
  saveAndApply: 'Save & Apply (up -d)',
  saving: 'Saving...',
  applying: 'Applying...',
  yamlEditorTitle: 'Compose YAML Editor',
  copyYaml: 'Copy',
  copied: 'Copied',
  commandPreview: 'Command',
  confirm: 'Confirm',
  cancel: 'Cancel',
  containersCount: 'containers',
  refresh: 'Refresh',
  toastDeployed: 'App "{name}" deployed.',
  toastPullRecreate: 'Stack "{name}" updated.',
  toastStarted: 'Stack "{name}" started.',
  toastRestarted: 'Stack "{name}" restarted.',
  toastStopped: 'Stack "{name}" stopped.',
  toastRemoved: 'Stack "{name}" removed.',
  toastSaved: 'Compose file saved.',
  toastSavedApplied: 'Changes applied to "{name}".',
  toastDockerInstalled: 'Docker Engine installed.',
  toastActionFailed: 'Operation failed.',
};

const FA: DockerComposeStrings = {
  subtabAppStore: 'فروشگاه اپ (۱-کلیک)',
  subtabStacks: 'استک‌های Compose',
  installDockerTitle: 'موتور Docker روی این سرور نصب نیست',
  installDockerDesc: 'می‌توانید Docker Engine و افزونه Docker Compose را با یک کلیک از طریق اسکریپت رسمی داکر روی سرور نصب کنید.',
  installDockerBtn: 'نصب یک‌کلیکی داکر',
  installingDocker: 'در حال نصب داکر...',
  appStoreSearch: 'جست‌وجو در اپ‌های آماده (مثلاً nginx، postgres، uptime، n8n)...',
  installBtn: 'نصب',
  deployTitle: 'نصب اپلیکیشن داکر',
  stackNameLabel: 'نام استک (Stack)',
  deployDirHint: 'به‌صورت یک استک منظم Docker Compose در مسیر /opt/zentradeck-stacks/<name> نصب می‌شود',
  yamlPreview: 'فایل docker-compose.yml',
  editYamlBeforeDeploy: 'ویرایش دستی YAML',
  deployNow: 'نصب و اجرا',
  deploying: 'در حال استقرار...',
  recommendedRam: 'رم',
  defaultPorts: 'پورت',
  noAppsMatch: 'اپلیکیشنی با این جست‌وجو پیدا نشد.',
  noStacks: 'هنوز هیچ استک Docker Compose روی این سرور پیدا نشد. می‌توانید از فروشگاه اپ با یک کلیک نصب کنید!',
  managedBadge: 'ZentraDeck',
  externalBadge: 'خارجی',
  statusRunning: 'در حال اجرا',
  statusPartial: 'ناقص',
  statusStopped: 'متوقف',
  pullRecreate: 'آپدیت (Pull & Recreate)',
  pullRecreateTitle: 'آپدیت ایمیج و بازسازی استک',
  pullRecreateDesc: 'آخرین نسخه ایمیج‌های این استک دانلود شده و کانتینرها با کمترین قطعی بازسازی می‌شوند.',
  editCompose: 'ویرایش YAML',
  startUp: 'اجرا',
  restartStack: 'ری‌استارت',
  stopStack: 'توقف',
  removeStack: 'حذف استک',
  removeStackTitle: 'حذف استک Compose',
  removeStackDesc: 'همه کانتینرها و شبکه‌های تعریف‌شده در این استک متوقف و حذف می‌شوند.',
  removeStackDir: 'حذف پوشه استک و فایل docker-compose.yml',
  removeStackVolumes: 'حذف والیوم‌ها و دیتای متصل (-v)',
  saveOnly: 'ذخیره فایل',
  saveAndApply: 'ذخیره و اعمال (up -d)',
  saving: 'در حال ذخیره...',
  applying: 'در حال اعمال...',
  yamlEditorTitle: 'ویرایشگر docker-compose.yml',
  copyYaml: 'کپی',
  copied: 'کپی شد',
  commandPreview: 'دستور اجراشونده',
  confirm: 'تأیید',
  cancel: 'انصراف',
  containersCount: 'کانتینر',
  refresh: 'بروزرسانی',
  toastDeployed: 'برنامه «{name}» نصب و اجرا شد.',
  toastPullRecreate: 'استک «{name}» بروزرسانی شد.',
  toastStarted: 'استک «{name}» اجرا شد.',
  toastRestarted: 'استک «{name}» ری‌استارت شد.',
  toastStopped: 'استک «{name}» متوقف شد.',
  toastRemoved: 'استک «{name}» حذف شد.',
  toastSaved: 'فایل Compose ذخیره شد.',
  toastSavedApplied: 'تغییرات «{name}» ذخیره و اعمال شد.',
  toastDockerInstalled: 'داکر با موفقیت نصب شد.',
  toastActionFailed: 'عملیات ناموفق بود.',
};

const ZH: DockerComposeStrings = {
  ...EN,
  subtabAppStore: '应用商店',
  subtabStacks: 'Compose 堆栈',
  installDockerTitle: '未安装 Docker Engine',
  installDockerBtn: '一键安装 Docker',
  installingDocker: '正在安装 Docker...',
  appStoreSearch: '搜索一键部署应用 (nginx, postgres, uptime, n8n)...',
  installBtn: '安装',
  deployTitle: '部署 Docker 应用',
  stackNameLabel: '堆栈名称',
  deployNow: '立即部署',
  deploying: '部署中...',
  noStacks: '未找到 Compose 堆栈，可从应用商店一键部署！',
  statusRunning: '运行中',
  statusPartial: '部分运行',
  statusStopped: '已停止',
  pullRecreate: '拉取并重建',
  editCompose: '编辑 YAML',
  startUp: '启动',
  restartStack: '重启',
  stopStack: '停止',
  removeStack: '删除',
  saveOnly: '仅保存',
  saveAndApply: '保存并应用 (up -d)',
  yamlEditorTitle: 'Compose YAML 编辑器',
  cancel: '取消',
  confirm: '确认',
  recommendedRam: '内存',
  defaultPorts: '端口',
  refresh: '刷新',
  toastDeployed: '应用「{name}」已部署。',
  toastPullRecreate: '堆栈「{name}」已更新。',
  toastStarted: '堆栈「{name}」已启动。',
  toastRestarted: '堆栈「{name}」已重启。',
  toastStopped: '堆栈「{name}」已停止。',
  toastRemoved: '堆栈「{name}」已删除。',
  toastSaved: 'Compose 文件已保存。',
  toastSavedApplied: '已保存并应用「{name}」。',
  toastDockerInstalled: 'Docker 安装完成。',
  toastActionFailed: '操作失败。',
};

const PT: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'Loja de Apps',
  subtabStacks: 'Stacks Compose',
  installDockerBtn: 'Instalar Docker em 1 Clique',
  installBtn: 'Instalar',
  deployTitle: 'Implantar App Docker',
  deployNow: 'Implantar Stack',
  pullRecreate: 'Atualizar (Pull & Recreate)',
  editCompose: 'Editar YAML',
  saveOnly: 'Salvar YAML',
  saveAndApply: 'Salvar e Aplicar',
  removeStack: 'Remover',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  defaultPorts: 'Portas',
  refresh: 'Atualizar',
  toastDeployed: 'App "{name}" implantado.',
  toastPullRecreate: 'Stack "{name}" atualizado.',
  toastStarted: 'Stack "{name}" iniciado.',
  toastRestarted: 'Stack "{name}" reiniciado.',
  toastStopped: 'Stack "{name}" parado.',
  toastRemoved: 'Stack "{name}" removido.',
  toastSaved: 'Arquivo Compose salvo.',
  toastSavedApplied: 'Alterações aplicadas em "{name}".',
  toastDockerInstalled: 'Docker instalado.',
  toastActionFailed: 'Falha na operação.',
};

const ES: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'Tienda de Apps',
  subtabStacks: 'Stacks Compose',
  installDockerBtn: 'Instalar Docker en 1 Clic',
  installBtn: 'Instalar',
  deployTitle: 'Desplegar App Docker',
  deployNow: 'Desplegar Stack',
  pullRecreate: 'Actualizar (Pull & Recreate)',
  editCompose: 'Editar YAML',
  saveOnly: 'Guardar YAML',
  saveAndApply: 'Guardar y Aplicar',
  removeStack: 'Eliminar',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  defaultPorts: 'Puertos',
  refresh: 'Actualizar',
  toastDeployed: 'App "{name}" desplegada.',
  toastPullRecreate: 'Stack "{name}" actualizado.',
  toastStarted: 'Stack "{name}" iniciado.',
  toastRestarted: 'Stack "{name}" reiniciado.',
  toastStopped: 'Stack "{name}" detenido.',
  toastRemoved: 'Stack "{name}" eliminado.',
  toastSaved: 'Archivo Compose guardado.',
  toastSavedApplied: 'Cambios aplicados en "{name}".',
  toastDockerInstalled: 'Docker instalado.',
  toastActionFailed: 'Operación fallida.',
};

const DE: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'App Store',
  subtabStacks: 'Compose Stacks',
  installDockerBtn: 'Docker mit 1 Klick installieren',
  installBtn: 'Installieren',
  deployTitle: 'Docker-App bereitstellen',
  deployNow: 'Stack bereitstellen',
  pullRecreate: 'Pull & Neu erstellen',
  editCompose: 'YAML bearbeiten',
  saveOnly: 'Speichern',
  saveAndApply: 'Speichern & Anwenden',
  removeStack: 'Entfernen',
  cancel: 'Abbrechen',
  confirm: 'Bestätigen',
  refresh: 'Aktualisieren',
  toastDeployed: 'App "{name}" bereitgestellt.',
  toastPullRecreate: 'Stack "{name}" aktualisiert.',
  toastStarted: 'Stack "{name}" gestartet.',
  toastRestarted: 'Stack "{name}" neu gestartet.',
  toastStopped: 'Stack "{name}" gestoppt.',
  toastRemoved: 'Stack "{name}" entfernt.',
  toastSaved: 'Compose-Datei gespeichert.',
  toastSavedApplied: 'Änderungen auf "{name}" angewendet.',
  toastDockerInstalled: 'Docker installiert.',
  toastActionFailed: 'Vorgang fehlgeschlagen.',
};

const FR: DockerComposeStrings = {
  ...EN,
  subtabAppStore: "Boutique d'Apps",
  subtabStacks: 'Stacks Compose',
  installDockerBtn: 'Installer Docker en 1 clic',
  installBtn: 'Installer',
  deployTitle: 'Déployer une app Docker',
  deployNow: 'Déployer',
  pullRecreate: 'Mettre à jour (Pull & Recreate)',
  editCompose: 'Éditer YAML',
  saveOnly: 'Enregistrer',
  saveAndApply: 'Enregistrer et Appliquer',
  removeStack: 'Supprimer',
  cancel: 'Annuler',
  confirm: 'Confirmer',
  refresh: 'Actualiser',
  toastDeployed: 'App « {name} » déployée.',
  toastPullRecreate: 'Stack « {name} » mis à jour.',
  toastStarted: 'Stack « {name} » démarré.',
  toastRestarted: 'Stack « {name} » redémarré.',
  toastStopped: 'Stack « {name} » arrêté.',
  toastRemoved: 'Stack « {name} » supprimé.',
  toastSaved: 'Fichier Compose enregistré.',
  toastSavedApplied: 'Modifications appliquées à « {name} ».',
  toastDockerInstalled: 'Docker installé.',
  toastActionFailed: "Échec de l'opération.",
};

const JA: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'アプリストア',
  subtabStacks: 'Compose スタック',
  installDockerBtn: '1クリックでDocker導入',
  installBtn: 'インストール',
  deployTitle: 'Dockerアプリをデプロイ',
  deployNow: 'デプロイ',
  pullRecreate: '更新 (Pull & Recreate)',
  editCompose: 'YAML編集',
  saveOnly: '保存',
  saveAndApply: '保存して適用',
  removeStack: '削除',
  cancel: 'キャンセル',
  confirm: '確認',
  defaultPorts: 'ポート',
  refresh: '更新',
  toastDeployed: 'アプリ「{name}」をデプロイしました。',
  toastPullRecreate: 'スタック「{name}」を更新しました。',
  toastStarted: 'スタック「{name}」を起動しました。',
  toastRestarted: 'スタック「{name}」を再起動しました。',
  toastStopped: 'スタック「{name}」を停止しました。',
  toastRemoved: 'スタック「{name}」を削除しました。',
  toastSaved: 'Composeファイルを保存しました。',
  toastSavedApplied: '「{name}」の変更を適用しました。',
  toastDockerInstalled: 'Dockerをインストールしました。',
  toastActionFailed: '操作に失敗しました。',
};

const RU: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'Магазин приложений',
  subtabStacks: 'Compose стеки',
  installDockerBtn: 'Установить Docker в 1 клик',
  installBtn: 'Установить',
  deployTitle: 'Развернуть Docker-приложение',
  deployNow: 'Развернуть',
  pullRecreate: 'Обновить (Pull & Recreate)',
  editCompose: 'Редактор YAML',
  saveOnly: 'Сохранить',
  saveAndApply: 'Сохранить и применить',
  removeStack: 'Удалить',
  cancel: 'Отмена',
  confirm: 'Подтвердить',
  recommendedRam: 'ОЗУ',
  defaultPorts: 'Порты',
  refresh: 'Обновить',
  toastDeployed: 'Приложение «{name}» развёрнуто.',
  toastPullRecreate: 'Стек «{name}» обновлён.',
  toastStarted: 'Стек «{name}» запущен.',
  toastRestarted: 'Стек «{name}» перезапущен.',
  toastStopped: 'Стек «{name}» остановлен.',
  toastRemoved: 'Стек «{name}» удалён.',
  toastSaved: 'Файл Compose сохранён.',
  toastSavedApplied: 'Изменения применены к «{name}».',
  toastDockerInstalled: 'Docker установлен.',
  toastActionFailed: 'Ошибка операции.',
};

const KO: DockerComposeStrings = {
  ...EN,
  subtabAppStore: '앱 스토어',
  subtabStacks: 'Compose 스택',
  installDockerBtn: '원클릭 Docker 설치',
  installBtn: '설치',
  deployTitle: 'Docker 앱 배포',
  deployNow: '배포하기',
  pullRecreate: '업데이트 (Pull & Recreate)',
  editCompose: 'YAML 편집',
  saveOnly: '저장',
  saveAndApply: '저장 및 적용',
  removeStack: '삭제',
  cancel: '취소',
  confirm: '확인',
  defaultPorts: '포트',
  refresh: '새로고침',
  toastDeployed: '앱 "{name}" 배포 완료.',
  toastPullRecreate: '스택 "{name}" 업데이트 완료.',
  toastStarted: '스택 "{name}" 시작됨.',
  toastRestarted: '스택 "{name}" 재시작됨.',
  toastStopped: '스택 "{name}" 중지됨.',
  toastRemoved: '스택 "{name}" 삭제됨.',
  toastSaved: 'Compose 파일이 저장되었습니다.',
  toastSavedApplied: '"{name}" 변경 사항이 적용되었습니다.',
  toastDockerInstalled: 'Docker가 설치되었습니다.',
  toastActionFailed: '작업에 실패했습니다.',
};

const ID: DockerComposeStrings = {
  ...EN,
  subtabAppStore: 'Toko Aplikasi',
  subtabStacks: 'Stack Compose',
  installDockerBtn: 'Pasang Docker 1-Klik',
  installBtn: 'Pasang',
  deployTitle: 'Deploy Aplikasi Docker',
  deployNow: 'Deploy Stack',
  pullRecreate: 'Perbarui (Pull & Recreate)',
  editCompose: 'Edit YAML',
  saveOnly: 'Simpan YAML',
  saveAndApply: 'Simpan & Terapkan',
  removeStack: 'Hapus',
  cancel: 'Batal',
  confirm: 'Konfirmasi',
  defaultPorts: 'Port',
  refresh: 'Muat Ulang',
  toastDeployed: 'Aplikasi "{name}" terpasang.',
  toastPullRecreate: 'Stack "{name}" diperbarui.',
  toastStarted: 'Stack "{name}" dijalankan.',
  toastRestarted: 'Stack "{name}" dimulai ulang.',
  toastStopped: 'Stack "{name}" dihentikan.',
  toastRemoved: 'Stack "{name}" dihapus.',
  toastSaved: 'File Compose disimpan.',
  toastSavedApplied: 'Perubahan diterapkan ke "{name}".',
  toastDockerInstalled: 'Docker berhasil dipasang.',
  toastActionFailed: 'Operasi gagal.',
};

const COMPOSE_I18N: Record<string, DockerComposeStrings> = {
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

export function getDockerComposeStrings(lang: string): DockerComposeStrings {
  return COMPOSE_I18N[lang] || EN;
}