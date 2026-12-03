export type DockerCategoryId =
  | 'all'
  | 'proxy'
  | 'database'
  | 'monitoring'
  | 'devtools'
  | 'selfhosted'
  | 'networking'
  | 'other';

export interface DockerPanelStrings {
  subtabContainers: string;
  subtabImages: string;
  searchContainers: string;
  searchImages: string;
  groupByCategory: string;
  flatView: string;
  noContainersMatch: string;
  deleteContainer: string;
  deleteContainerTitle: string;
  deleteContainerDesc: string;
  forceRemove: string;
  removeVolumes: string;
  commandPreview: string;
  confirmDelete: string;
  cancel: string;
  // Images
  totalImages: string;
  inUse: string;
  unused: string;
  dangling: string;
  filterAll: string;
  pullImage: string;
  pullPlaceholder: string;
  pulling: string;
  pruneUnused: string;
  pruneTitle: string;
  pruneDanglingOnly: string;
  pruneAllUnused: string;
  pruning: string;
  confirmPrune: string;
  removeImage: string;
  removeImageTitle: string;
  inUseWarn: string;
  forceRemoveImage: string;
  noImages: string;
  refresh: string;
  size: string;
  created: string;
  usedBy: string;
  stackLabel: string;
  toastPulled: string;
  toastPruned: string;
  toastImageRemoved: string;
  toastContainerRemoved: string;
  toastContainerStarted: string;
  toastContainerStopped: string;
  toastContainerRestarted: string;
  categories: Record<DockerCategoryId, string>;
}

const EN: DockerPanelStrings = {
  subtabContainers: 'Containers',
  subtabImages: 'Images',
  searchContainers: 'Filter containers by name, image, stack...',
  searchImages: 'Filter images by repository, tag, ID...',
  groupByCategory: 'Grouped',
  flatView: 'Flat',
  noContainersMatch: 'No containers match your current filter.',
  deleteContainer: 'Remove',
  deleteContainerTitle: 'Remove Container',
  deleteContainerDesc: 'Remove this container from the server. Running containers require Force remove.',
  forceRemove: 'Force remove (-f) even if running',
  removeVolumes: 'Remove anonymous volumes (-v)',
  commandPreview: 'Command',
  confirmDelete: 'Confirm Remove',
  cancel: 'Cancel',
  totalImages: 'Total',
  inUse: 'In Use',
  unused: 'Unused',
  dangling: 'Dangling',
  filterAll: 'All',
  pullImage: 'Pull Image',
  pullPlaceholder: 'e.g. nginx:alpine or louislam/uptime-kuma:1',
  pulling: 'Pulling...',
  pruneUnused: 'Prune Unused',
  pruneTitle: 'Prune Docker Images',
  pruneDanglingOnly: 'Dangling images only (<none>) — safe cleanup',
  pruneAllUnused: 'All unused images (not used by any container)',
  pruning: 'Pruning...',
  confirmPrune: 'Run Prune',
  removeImage: 'Remove',
  removeImageTitle: 'Remove Docker Image',
  inUseWarn: 'This image is currently referenced by container(s). Force removal (-f) may be required.',
  forceRemoveImage: 'Force remove (-f)',
  noImages: 'No Docker images found.',
  refresh: 'Refresh',
  size: 'Size',
  created: 'Created',
  usedBy: 'Used by',
  stackLabel: 'Stack',
  toastPulled: 'Image "{ref}" pulled.',
  toastPruned: 'Unused images pruned.',
  toastImageRemoved: 'Docker image removed.',
  toastContainerRemoved: 'Container "{name}" removed.',
  toastContainerStarted: 'Container "{name}" started.',
  toastContainerStopped: 'Container "{name}" stopped.',
  toastContainerRestarted: 'Container "{name}" restarted.',
  categories: {
    all: 'All',
    proxy: 'Proxy & Web',
    database: 'Databases',
    monitoring: 'Monitoring',
    devtools: 'DevTools',
    selfhosted: 'Self-Hosted',
    networking: 'Networking',
    other: 'Other',
  },
};

const FA: DockerPanelStrings = {
  subtabContainers: 'کانتینرها',
  subtabImages: 'ایمیج‌ها',
  searchContainers: 'جست‌وجو بر اساس نام، ایمیج یا استک...',
  searchImages: 'جست‌وجو در ایمیج‌ها (ریپازیتوری، تگ، شناسه)...',
  groupByCategory: 'دسته‌بندی‌شده',
  flatView: 'لیست ساده',
  noContainersMatch: 'کانتینری با این فیلتر پیدا نشد.',
  deleteContainer: 'حذف',
  deleteContainerTitle: 'حذف کانتینر',
  deleteContainerDesc: 'این کانتینر از روی سرور حذف می‌شود. برای کانتینر در حال اجرا، گزینه حذف اجباری لازم است.',
  forceRemove: 'حذف اجباری (-f) حتی در صورت اجرا',
  removeVolumes: 'حذف والیوم‌های بی‌نام متصل (-v)',
  commandPreview: 'دستور اجراشونده',
  confirmDelete: 'تأیید حذف',
  cancel: 'انصراف',
  totalImages: 'کل ایمیج‌ها',
  inUse: 'در حال استفاده',
  unused: 'بلااستفاده',
  dangling: 'معلق (Dangling)',
  filterAll: 'همه',
  pullImage: 'دانلود ایمیج (Pull)',
  pullPlaceholder: 'مثلاً nginx:alpine یا louislam/uptime-kuma:1',
  pulling: 'در حال دانلود...',
  pruneUnused: 'پاک‌سازی بلااستفاده‌ها',
  pruneTitle: 'پاک‌سازی ایمیج‌های داکر (Prune)',
  pruneDanglingOnly: 'فقط ایمیج‌های معلق (<none>) — پاک‌سازی امن',
  pruneAllUnused: 'همه ایمیج‌های بلااستفاده (بدون کانتینر فعال)',
  pruning: 'در حال پاک‌سازی...',
  confirmPrune: 'اجرای پاک‌سازی',
  removeImage: 'حذف',
  removeImageTitle: 'حذف ایمیج داکر',
  inUseWarn: 'این ایمیج توسط کانتینر(ها) در حال استفاده است. برای حذف ممکن است گزینه Force (-f) لازم باشد.',
  forceRemoveImage: 'حذف اجباری (-f)',
  noImages: 'هیچ ایمیج داکری پیدا نشد.',
  refresh: 'بروزرسانی',
  size: 'حجم',
  created: 'ایجادشده',
  usedBy: 'مصرف توسط',
  stackLabel: 'استک',
  toastPulled: 'ایمیج «{ref}» دانلود شد.',
  toastPruned: 'ایمیج‌های بلااستفاده پاک‌سازی شدند.',
  toastImageRemoved: 'ایمیج داکر حذف شد.',
  toastContainerRemoved: 'کانتینر «{name}» حذف شد.',
  toastContainerStarted: 'کانتینر «{name}» اجرا شد.',
  toastContainerStopped: 'کانتینر «{name}» متوقف شد.',
  toastContainerRestarted: 'کانتینر «{name}» ری‌استارت شد.',
  categories: {
    all: 'همه',
    proxy: 'پراکسی و وب',
    database: 'دیتابیس‌ها',
    monitoring: 'مانیتورینگ',
    devtools: 'ابزار توسعه',
    selfhosted: 'سرویس‌های شخصی',
    networking: 'شبکه و DNS',
    other: 'سایر',
  },
};

const ZH: DockerPanelStrings = {
  ...EN,
  subtabContainers: '容器',
  subtabImages: '镜像',
  searchContainers: '按名称、镜像或 Stack 筛选容器...',
  searchImages: '按仓库、标签或 ID 筛选镜像...',
  groupByCategory: '按分类分组',
  flatView: '平铺列表',
  noContainersMatch: '没有符合条件的容器。',
  deleteContainer: '删除',
  deleteContainerTitle: '删除容器',
  deleteContainerDesc: '从服务器删除此容器。运行中的容器需要强制删除。',
  forceRemove: '强制删除 (-f)',
  removeVolumes: '删除关联匿名卷 (-v)',
  commandPreview: '命令预览',
  confirmDelete: '确认删除',
  cancel: '取消',
  totalImages: '总计',
  inUse: '使用中',
  unused: '未使用',
  dangling: '悬空',
  filterAll: '全部',
  pullImage: '拉取镜像',
  pulling: '拉取中...',
  pruneUnused: '清理未使用镜像',
  pruneTitle: '清理 Docker 镜像',
  pruneDanglingOnly: '仅清理悬空镜像 (<none>)',
  pruneAllUnused: '清理所有未使用的镜像',
  pruning: '清理中...',
  confirmPrune: '开始清理',
  removeImage: '删除',
  removeImageTitle: '删除 Docker 镜像',
  inUseWarn: '此镜像正在被容器使用，可能需要强制删除 (-f)。',
  forceRemoveImage: '强制删除 (-f)',
  noImages: '未找到 Docker 镜像。',
  refresh: '刷新',
  size: '大小',
  created: '创建时间',
  usedBy: '使用者',
  toastPulled: '已拉取镜像「{ref}」。',
  toastPruned: '已清理未使用的镜像。',
  toastImageRemoved: '已删除 Docker 镜像。',
  toastContainerRemoved: '已删除容器「{name}」。',
  toastContainerStarted: '已启动容器「{name}」。',
  toastContainerStopped: '已停止容器「{name}」。',
  toastContainerRestarted: '已重启容器「{name}」。',
  categories: {
    all: '全部',
    proxy: '代理与 Web',
    database: '数据库',
    monitoring: '监控',
    devtools: '开发工具',
    selfhosted: '自托管应用',
    networking: '网络与 DNS',
    other: '其他',
  },
};

const PT: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Contêineres',
  subtabImages: 'Imagens',
  searchContainers: 'Filtrar contêineres por nome, imagem, stack...',
  searchImages: 'Filtrar imagens por repositório, tag, ID...',
  groupByCategory: 'Agrupado',
  flatView: 'Lista',
  deleteContainer: 'Remover',
  deleteContainerTitle: 'Remover Contêiner',
  forceRemove: 'Forçar remoção (-f)',
  removeVolumes: 'Remover volumes anônimos (-v)',
  commandPreview: 'Comando',
  confirmDelete: 'Confirmar Remoção',
  cancel: 'Cancelar',
  inUse: 'Em Uso',
  unused: 'Sem Uso',
  filterAll: 'Todos',
  pullImage: 'Baixar Imagem',
  pruneUnused: 'Limpar Sem Uso',
  pruneTitle: 'Limpar Imagens Docker',
  confirmPrune: 'Executar Limpeza',
  removeImage: 'Remover',
  removeImageTitle: 'Remover Imagem Docker',
  noImages: 'Nenhuma imagem Docker encontrada.',
  refresh: 'Atualizar',
  toastPulled: 'Imagem "{ref}" baixada.',
  toastPruned: 'Imagens sem uso removidas.',
  toastImageRemoved: 'Imagem Docker removida.',
  toastContainerRemoved: 'Contêiner "{name}" removido.',
  toastContainerStarted: 'Contêiner "{name}" iniciado.',
  toastContainerStopped: 'Contêiner "{name}" parado.',
  toastContainerRestarted: 'Contêiner "{name}" reiniciado.',
  categories: {
    all: 'Todos',
    proxy: 'Proxy & Web',
    database: 'Bancos de Dados',
    monitoring: 'Monitoramento',
    devtools: 'DevTools',
    selfhosted: 'Self-Hosted',
    networking: 'Rede & DNS',
    other: 'Outros',
  },
};

const ES: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Contenedores',
  subtabImages: 'Imágenes',
  searchContainers: 'Filtrar contenedores por nombre, imagen, stack...',
  searchImages: 'Filtrar imágenes por repositorio, etiqueta, ID...',
  groupByCategory: 'Agrupado',
  flatView: 'Lista',
  deleteContainer: 'Eliminar',
  deleteContainerTitle: 'Eliminar Contenedor',
  forceRemove: 'Forzar eliminación (-f)',
  removeVolumes: 'Eliminar volúmenes anónimos (-v)',
  commandPreview: 'Comando',
  confirmDelete: 'Confirmar Eliminación',
  cancel: 'Cancelar',
  inUse: 'En Uso',
  unused: 'Sin Uso',
  filterAll: 'Todos',
  pullImage: 'Descargar Imagen',
  pruneUnused: 'Limpiar Sin Uso',
  pruneTitle: 'Limpiar Imágenes Docker',
  confirmPrune: 'Ejecutar Limpieza',
  removeImage: 'Eliminar',
  removeImageTitle: 'Eliminar Imagen Docker',
  noImages: 'No se encontraron imágenes Docker.',
  refresh: 'Actualizar',
  toastPulled: 'Imagen "{ref}" descargada.',
  toastPruned: 'Imágenes sin uso limpiadas.',
  toastImageRemoved: 'Imagen Docker eliminada.',
  toastContainerRemoved: 'Contenedor "{name}" eliminado.',
  toastContainerStarted: 'Contenedor "{name}" iniciado.',
  toastContainerStopped: 'Contenedor "{name}" detenido.',
  toastContainerRestarted: 'Contenedor "{name}" reiniciado.',
  categories: {
    all: 'Todos',
    proxy: 'Proxy y Web',
    database: 'Bases de Datos',
    monitoring: 'Monitoreo',
    devtools: 'DevTools',
    selfhosted: 'Autoalojados',
    networking: 'Redes y DNS',
    other: 'Otros',
  },
};

const DE: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Container',
  subtabImages: 'Images',
  groupByCategory: 'Gruppiert',
  flatView: 'Liste',
  deleteContainer: 'Entfernen',
  deleteContainerTitle: 'Container entfernen',
  forceRemove: 'Entfernen erzwingen (-f)',
  removeVolumes: 'Anonyme Volumes entfernen (-v)',
  commandPreview: 'Befehl',
  confirmDelete: 'Löschen bestätigen',
  cancel: 'Abbrechen',
  inUse: 'In Benutzung',
  unused: 'Ungenutzt',
  filterAll: 'Alle',
  pullImage: 'Image laden',
  pruneUnused: 'Ungenutzte bereinigen',
  pruneTitle: 'Docker-Images bereinigen',
  confirmPrune: 'Bereinigen',
  removeImage: 'Entfernen',
  removeImageTitle: 'Docker-Image entfernen',
  noImages: 'Keine Docker-Images gefunden.',
  refresh: 'Aktualisieren',
  toastPulled: 'Image "{ref}" geladen.',
  toastPruned: 'Ungenutzte Images bereinigt.',
  toastImageRemoved: 'Docker-Image entfernt.',
  toastContainerRemoved: 'Container "{name}" entfernt.',
  toastContainerStarted: 'Container "{name}" gestartet.',
  toastContainerStopped: 'Container "{name}" gestoppt.',
  toastContainerRestarted: 'Container "{name}" neu gestartet.',
  categories: {
    all: 'Alle',
    proxy: 'Proxy & Web',
    database: 'Datenbanken',
    monitoring: 'Monitoring',
    devtools: 'Entwicklertools',
    selfhosted: 'Self-Hosted',
    networking: 'Netzwerk',
    other: 'Sonstige',
  },
};

const FR: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Conteneurs',
  subtabImages: 'Images',
  groupByCategory: 'Groupé',
  flatView: 'Liste',
  deleteContainer: 'Supprimer',
  deleteContainerTitle: 'Supprimer le conteneur',
  forceRemove: 'Forcer la suppression (-f)',
  removeVolumes: 'Supprimer les volumes anonymes (-v)',
  commandPreview: 'Commande',
  confirmDelete: 'Confirmer',
  cancel: 'Annuler',
  inUse: 'Utilisée',
  unused: 'Inutilisée',
  filterAll: 'Tout',
  pullImage: 'Télécharger',
  pruneUnused: 'Nettoyer',
  pruneTitle: 'Nettoyer les images Docker',
  confirmPrune: 'Lancer le nettoyage',
  removeImage: 'Supprimer',
  removeImageTitle: "Supprimer l'image Docker",
  noImages: 'Aucune image Docker trouvée.',
  refresh: 'Actualiser',
  toastPulled: 'Image « {ref} » téléchargée.',
  toastPruned: 'Images inutilisées nettoyées.',
  toastImageRemoved: 'Image Docker supprimée.',
  toastContainerRemoved: 'Conteneur « {name} » supprimé.',
  toastContainerStarted: 'Conteneur « {name} » démarré.',
  toastContainerStopped: 'Conteneur « {name} » arrêté.',
  toastContainerRestarted: 'Conteneur « {name} » redémarré.',
  categories: {
    all: 'Tout',
    proxy: 'Proxy & Web',
    database: 'Bases de données',
    monitoring: 'Supervision',
    devtools: 'Outils Dev',
    selfhosted: 'Auto-hébergé',
    networking: 'Réseau',
    other: 'Autres',
  },
};

const JA: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'コンテナ',
  subtabImages: 'イメージ',
  groupByCategory: 'カテゴリ別',
  flatView: '一覧',
  deleteContainer: '削除',
  deleteContainerTitle: 'コンテナを削除',
  forceRemove: '強制削除 (-f)',
  removeVolumes: '匿名ボリュームも削除 (-v)',
  commandPreview: 'コマンド',
  confirmDelete: '削除を確認',
  cancel: 'キャンセル',
  inUse: '使用中',
  unused: '未使用',
  filterAll: 'すべて',
  pullImage: 'イメージ取得',
  pruneUnused: '未使用を整理',
  pruneTitle: 'Dockerイメージの整理',
  confirmPrune: '整理を実行',
  removeImage: '削除',
  removeImageTitle: 'Dockerイメージを削除',
  noImages: 'Dockerイメージが見つかりません。',
  refresh: '更新',
  toastPulled: 'イメージ「{ref}」を取得しました。',
  toastPruned: '未使用イメージを整理しました。',
  toastImageRemoved: 'Dockerイメージを削除しました。',
  toastContainerRemoved: 'コンテナ「{name}」を削除しました。',
  toastContainerStarted: 'コンテナ「{name}」を起動しました。',
  toastContainerStopped: 'コンテナ「{name}」を停止しました。',
  toastContainerRestarted: 'コンテナ「{name}」を再起動しました。',
  categories: {
    all: 'すべて',
    proxy: 'プロキシ・Web',
    database: 'データベース',
    monitoring: '監視',
    devtools: '開発ツール',
    selfhosted: 'セルフホスト',
    networking: 'ネットワーク',
    other: 'その他',
  },
};

const RU: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Контейнеры',
  subtabImages: 'Образы',
  groupByCategory: 'По категориям',
  flatView: 'Списком',
  deleteContainer: 'Удалить',
  deleteContainerTitle: 'Удалить контейнер',
  forceRemove: 'Принудительно (-f)',
  removeVolumes: 'Удалить анонимные тома (-v)',
  commandPreview: 'Команда',
  confirmDelete: 'Подтвердить',
  cancel: 'Отмена',
  inUse: 'Используется',
  unused: 'Не используется',
  filterAll: 'Все',
  pullImage: 'Скачать образ',
  pruneUnused: 'Очистить неиспользуемые',
  pruneTitle: 'Очистка образов Docker',
  confirmPrune: 'Запустить очистку',
  removeImage: 'Удалить',
  removeImageTitle: 'Удалить образ Docker',
  noImages: 'Образы Docker не найдены.',
  refresh: 'Обновить',
  toastPulled: 'Образ «{ref}» загружен.',
  toastPruned: 'Неиспользуемые образы очищены.',
  toastImageRemoved: 'Образ Docker удалён.',
  toastContainerRemoved: 'Контейнер «{name}» удалён.',
  toastContainerStarted: 'Контейнер «{name}» запущен.',
  toastContainerStopped: 'Контейнер «{name}» остановлен.',
  toastContainerRestarted: 'Контейнер «{name}» перезапущен.',
  categories: {
    all: 'Все',
    proxy: 'Прокси и Web',
    database: 'Базы данных',
    monitoring: 'Мониторинг',
    devtools: 'Инструменты',
    selfhosted: 'Self-Hosted',
    networking: 'Сеть и DNS',
    other: 'Другое',
  },
};

const KO: DockerPanelStrings = {
  ...EN,
  subtabContainers: '컨테이너',
  subtabImages: '이미지',
  groupByCategory: '카테고리별',
  flatView: '목록',
  deleteContainer: '삭제',
  deleteContainerTitle: '컨테이너 삭제',
  forceRemove: '강제 삭제 (-f)',
  removeVolumes: '익명 볼륨 삭제 (-v)',
  commandPreview: '명령어',
  confirmDelete: '삭제 확인',
  cancel: '취소',
  inUse: '사용 중',
  unused: '미사용',
  filterAll: '전체',
  pullImage: '이미지 풀',
  pruneUnused: '미사용 정리',
  pruneTitle: 'Docker 이미지 정리',
  confirmPrune: '정리 실행',
  removeImage: '삭제',
  removeImageTitle: 'Docker 이미지 삭제',
  noImages: 'Docker 이미지가 없습니다.',
  refresh: '새로고침',
  toastPulled: '이미지 "{ref}"을(를) 받았습니다.',
  toastPruned: '미사용 이미지를 정리했습니다.',
  toastImageRemoved: 'Docker 이미지가 삭제되었습니다.',
  toastContainerRemoved: '컨테이너 "{name}"이(가) 삭제되었습니다.',
  toastContainerStarted: '컨테이너 "{name}"이(가) 시작되었습니다.',
  toastContainerStopped: '컨테이너 "{name}"이(가) 중지되었습니다.',
  toastContainerRestarted: '컨테이너 "{name}"이(가) 재시작되었습니다.',
  categories: {
    all: '전체',
    proxy: '프록시 및 웹',
    database: '데이터베이스',
    monitoring: '모니터링',
    devtools: '개발 도구',
    selfhosted: '셀프호스팅',
    networking: '네트워크',
    other: '기타',
  },
};

const ID: DockerPanelStrings = {
  ...EN,
  subtabContainers: 'Kontainer',
  subtabImages: 'Image',
  groupByCategory: 'Dikelompokkan',
  flatView: 'Daftar',
  deleteContainer: 'Hapus',
  deleteContainerTitle: 'Hapus Kontainer',
  forceRemove: 'Hapus paksa (-f)',
  removeVolumes: 'Hapus volume anonim (-v)',
  commandPreview: 'Perintah',
  confirmDelete: 'Konfirmasi Hapus',
  cancel: 'Batal',
  inUse: 'Digunakan',
  unused: 'Tidak Digunakan',
  filterAll: 'Semua',
  pullImage: 'Tarik Image',
  pruneUnused: 'Bersihkan Image',
  pruneTitle: 'Bersihkan Image Docker',
  confirmPrune: 'Jalankan Pembersihan',
  removeImage: 'Hapus',
  removeImageTitle: 'Hapus Image Docker',
  noImages: 'Tidak ada image Docker ditemukan.',
  refresh: 'Muat Ulang',
  toastPulled: 'Image "{ref}" berhasil diunduh.',
  toastPruned: 'Image tidak terpakai dibersihkan.',
  toastImageRemoved: 'Image Docker dihapus.',
  toastContainerRemoved: 'Kontainer "{name}" dihapus.',
  toastContainerStarted: 'Kontainer "{name}" dijalankan.',
  toastContainerStopped: 'Kontainer "{name}" dihentikan.',
  toastContainerRestarted: 'Kontainer "{name}" dimulai ulang.',
  categories: {
    all: 'Semua',
    proxy: 'Proxy & Web',
    database: 'Basis Data',
    monitoring: 'Pemantauan',
    devtools: 'Alat Dev',
    selfhosted: 'Self-Hosted',
    networking: 'Jaringan',
    other: 'Lainnya',
  },
};

const DOCKER_I18N: Record<string, DockerPanelStrings> = {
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

export function getDockerStrings(lang: string): DockerPanelStrings {
  return DOCKER_I18N[lang] || EN;
}

export function classifyContainerCategory(name: string, image: string): Exclude<DockerCategoryId, 'all'> {
  const hay = `${name} ${image}`.toLowerCase();
  if (/(nginx|caddy|traefik|haproxy|httpd|apache|cloudflared|npm|proxy-manager|envoy|varnish)/.test(hay)) {
    return 'proxy';
  }
  if (/(postgres|mysql|mariadb|redis|mongo|clickhouse|influx|minio|memcached|cockroach|timescale|dragonfly|valkey|qdrant)/.test(hay)) {
    return 'database';
  }
  if (/(uptime-kuma|grafana|prometheus|dozzle|netdata|loki|zabbix|portainer|cadvisor|watchtower|beszel|glances|alertmanager|otel)/.test(hay)) {
    return 'monitoring';
  }
  if (/(gitea|gitlab|jenkins|code-server|n8n|drone|woodpecker|registry|sonarqube|forgejo|coolify|dokploy|act_runner)/.test(hay)) {
    return 'devtools';
  }
  if (/(nextcloud|vaultwarden|bitwarden|filebrowser|immich|jellyfin|plex|paperless|homeassistant|ghost|wordpress|syncthing|owncloud|memos|homarr|homepage)/.test(hay)) {
    return 'selfhosted';
  }
  if (/(adguard|pihole|pi-hole|wireguard|wg-easy|tailscale|xray|v2ray|sing-box|openvpn|headscale|outline|shadowsocks|hysteria|3x-ui|marzban|amnezia|unbound)/.test(hay)) {
    return 'networking';
  }
  return 'other';
}