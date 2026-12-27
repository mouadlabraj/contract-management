import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'contrats.lang';
export const DEFAULT_LANG = 'fr';
export const LANGS = [
    { code: 'fr', label: 'FR', name: 'Français' },
    { code: 'ar', label: 'ع', name: 'العربية' },
    { code: 'en', label: 'EN', name: 'English' },
];

const LOCALES = { fr: 'fr-FR', ar: 'ar-EG', en: 'en-GB' }; // ar-EG => chiffres arabes comme sur la maquette

const dict = {
    fr: {
        brand: 'Contrats',
        menu: 'Menu',
        nav: { dashboard: 'Tableau de bord', newContract: 'Nouveau contrat', approvals: 'Approbations', tasks: 'Planning', admin: 'Administration' },
        home: 'Accueil',
        breadcrumb: 'Gestion des contrats',
        logout: 'Se déconnecter',
        openMenu: 'Ouvrir le menu',
        closeMenu: 'Fermer le menu',
        themeToLight: 'Passer en mode clair',
        themeToDark: 'Passer en mode sombre',
        language: 'Langue',
        back: 'Retour à la liste',
        backToContracts: 'Retour aux contrats',
        greeting: { morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir' },
        subtitle: 'Voici un aperçu des contrats de l’entreprise.',
        subtitleClient: 'Voici les contrats associés à votre compte.',
        stats: {
            total: 'Total des contrats', totalHint: 'Tous les contrats enregistrés',
            active: 'En vigueur', activeHint: 'Contrats actifs actuellement',
            pending: 'En attente d’approbation', pendingHint: 'À examiner par le responsable',
            expiring: 'Bientôt expirés', expiringHint: 'Dans les 30 prochains jours',
        },
        deadlines: { title: 'Échéances à venir', empty: 'Aucune échéance à venir.', today: 'Aujourd’hui' },
        list: {
            title: 'Contrats', search: 'Rechercher par référence ou titre', all: 'Tous',
            empty: 'Aucun contrat trouvé.', noMatch: 'Aucun contrat ne correspond à votre recherche.',
        },
        cols: { reference: 'Référence', title: 'Titre', party: 'Partie', priority: 'Priorité', start: 'Début', end: 'Fin', amount: 'Montant', status: 'Statut', actions: 'Actions' },
        status: { BROUILLON: 'Brouillon', EN_ATTENTE: 'En attente', ACCEPTE: 'Accepté', REFUSE: 'Refusé' },
        actions: {
            edit: 'Modifier', delete: 'Supprimer', submit: 'Envoyer pour approbation',
            confirmDelete: 'Supprimer ce contrat ?',
        },
        docs: {
            title: 'Documents', toggle: 'Documents', add: 'Ajouter un fichier', sending: 'Envoi…',
            added: 'Fichier ajouté avec succès.', loadError: 'Impossible de charger les fichiers.',
            uploadError: 'Échec de l’envoi du fichier.', download: 'Télécharger', none: 'Aucun document.',
        },
        notif: { title: 'Notifications', empty: 'Aucune notification.', new: 'Nouveau', loadError: 'Impossible de charger les notifications.' },
        form: {
            createTitle: 'Ajouter un contrat', createSub: 'Renseignez les informations du nouveau contrat.',
            editTitle: 'Modifier le contrat', editSub: 'Mettez à jour les informations du contrat.',
            reference: 'Référence', title: 'Titre', description: 'Description',
            start: 'Date de début', end: 'Date de fin', amount: 'Montant', type: 'Type de contrat',
            chooseType: 'Choisir un type', save: 'Enregistrer', saveChanges: 'Enregistrer les modifications',
            partyType: 'Partie contractante', partyClient: 'Client', partySupplier: 'Fournisseur', partyPartner: 'Partenaire', partyName: 'Nom du client / fournisseur / partenaire', partyEmail: 'E-mail du contact', partyPhone: 'Téléphone / WhatsApp', portalClient: 'Compte client associé (facultatif)', noPortalClient: 'Aucun compte portail', priority: 'Priorité',
        },
        approvals: {
            title: 'Contrats à approuver', sub: 'Examinez chaque contrat et prenez une décision.',
            empty: 'Aucun contrat en attente d’approbation.', comment: 'Commentaire',
            approve: 'Approuver', reject: 'Refuser', description: 'Description', noDescription: 'Aucune description',
        },
        admin: {
            title: 'Administration', sub: 'Gérez les utilisateurs et les types de contrat.',
            addUser: 'Ajouter un utilisateur', users: 'Utilisateurs', addType: 'Ajouter un type de contrat', types: 'Types de contrat',
            lastName: 'Nom', firstName: 'Prénom', email: 'E-mail', password: 'Mot de passe (8 caractères minimum)',
            newPassword: 'Nouveau mot de passe (facultatif)', chooseRole: 'Choisir un rôle', addUserBtn: 'Ajouter l’utilisateur',
            active: 'Actif', inactive: 'Désactivé', currentRole: 'Rôle actuel', typeName: 'Nom du type',
            phone: 'Téléphone / WhatsApp', assignClient: 'Associer un compte client', noClient: 'Aucun client associé', noContracts: 'Aucun contrat enregistré.',
            typeDesc: 'Description (facultative)', addTypeBtn: 'Ajouter le type', save: 'Enregistrer',
            noUsers: 'Aucun autre utilisateur.', noTypes: 'Aucun type de contrat.',
        },
        login: {
            title: 'Connexion', sub: 'Accédez à votre espace de gestion des contrats.',
            tagline: 'Suivez, validez et archivez vos contrats au même endroit.',
            email: 'Adresse e-mail', password: 'Mot de passe', submit: 'Se connecter',
            providersUnavailable: 'Connexion Google, Facebook et Microsoft à configurer ultérieurement.',
        },
        tasks: {
            title: 'Planning et tâches', sub: 'Organisez les actions de l’entreprise et leurs échéances.', add: 'Ajouter une tâche', taskTitle: 'Titre de la tâche', description: 'Description', due: 'Échéance', priority: 'Priorité', assignee: 'Responsable de la tâche', self: 'Moi-même', contract: 'Contrat lié (facultatif)', noContract: 'Aucun contrat lié', save: 'Créer la tâche', calendar: 'Calendrier des échéances', list: 'Tâches', all: 'Toutes', empty: 'Aucune tâche pour cette date.', clearDate: 'Effacer le filtre de date', status: 'État', update: 'Mettre à jour', low: 'Basse', medium: 'Moyenne', high: 'Haute', todo: 'À faire', inProgress: 'En cours', done: 'Terminée', previous: 'Mois précédent', next: 'Mois suivant', today: 'Aujourd’hui', noTasks: 'Aucune tâche enregistrée.',
        },
    },
    ar: {
        brand: 'عقودي',
        menu: 'القائمة',
        nav: { dashboard: 'لوحة القيادة', newContract: 'عقد جديد', approvals: 'المصادقات', tasks: 'التخطيط', admin: 'الإدارة' },
        home: 'الرئيسية',
        breadcrumb: 'إدارة العقود',
        logout: 'تسجيل الخروج',
        openMenu: 'فتح القائمة',
        closeMenu: 'إغلاق القائمة',
        themeToLight: 'التبديل إلى الوضع الفاتح',
        themeToDark: 'التبديل إلى الوضع الداكن',
        language: 'اللغة',
        back: 'العودة إلى القائمة',
        backToContracts: 'العودة إلى العقود',
        greeting: { morning: 'صباح الخير', afternoon: 'طاب يومك', evening: 'مساء الخير' },
        subtitle: 'ها هي نظرة عامة على عقود الشركة.',
        subtitleClient: 'هذه هي العقود المرتبطة بحسابك.',
        stats: {
            total: 'مجموع العقود', totalHint: 'جميع العقود المسجلة',
            active: 'سارية المفعول', activeHint: 'عقود نشطة حاليًا',
            pending: 'تنتظر المصادقة', pendingHint: 'تحتاج مراجعة المسؤول',
            expiring: 'قرب تاريخ انتهائها', expiringHint: 'خلال الثلاثين يومًا القادمة',
        },
        deadlines: { title: 'مواعيد قريبة', empty: 'لا توجد مواعيد قريبة.', today: 'اليوم' },
        list: {
            title: 'العقود', search: 'ابحث بالمرجع أو العنوان', all: 'الكل',
            empty: 'لا توجد عقود.', noMatch: 'لا يوجد عقد يطابق بحثك.',
        },
        cols: { reference: 'المرجع', title: 'العنوان', party: 'الطرف', priority: 'الأولوية', start: 'البداية', end: 'النهاية', amount: 'المبلغ', status: 'الحالة', actions: 'الإجراءات' },
        status: { BROUILLON: 'مسودة', EN_ATTENTE: 'قيد المصادقة', ACCEPTE: 'مقبول', REFUSE: 'مرفوض' },
        actions: { edit: 'تعديل', delete: 'حذف', submit: 'إرسال للمصادقة', confirmDelete: 'هل تريد حذف هذا العقد؟' },
        docs: {
            title: 'المستندات', toggle: 'المستندات', add: 'إضافة ملف', sending: 'جارٍ الإرسال…',
            added: 'تمت إضافة الملف بنجاح.', loadError: 'تعذّر تحميل الملفات.',
            uploadError: 'فشل إرسال الملف.', download: 'تنزيل', none: 'لا توجد مستندات.',
        },
        notif: { title: 'الإشعارات', empty: 'لا توجد إشعارات.', new: 'جديد', loadError: 'تعذّر تحميل الإشعارات.' },
        form: {
            createTitle: 'إضافة عقد', createSub: 'أدخل معلومات العقد الجديد.',
            editTitle: 'تعديل العقد', editSub: 'حدّث معلومات العقد.',
            reference: 'المرجع', title: 'العنوان', description: 'الوصف',
            start: 'تاريخ البداية', end: 'تاريخ النهاية', amount: 'المبلغ', type: 'نوع العقد',
            chooseType: 'اختر النوع', save: 'حفظ', saveChanges: 'حفظ التعديلات',
            partyType: 'الطرف المتعاقد', partyClient: 'عميل', partySupplier: 'مورد', partyPartner: 'شريك', partyName: 'اسم العميل / المورد / الشريك', partyEmail: 'بريد جهة الاتصال', partyPhone: 'الهاتف / واتساب', portalClient: 'حساب العميل المرتبط (اختياري)', noPortalClient: 'لا يوجد حساب عميل', priority: 'الأولوية',
        },
        approvals: {
            title: 'عقود بانتظار المصادقة', sub: 'راجع كل عقد ثم اتخذ قرارك.',
            empty: 'لا توجد عقود بانتظار المصادقة.', comment: 'تعليق',
            approve: 'مصادقة', reject: 'رفض', description: 'الوصف', noDescription: 'لا يوجد وصف',
        },
        admin: {
            title: 'الإدارة', sub: 'تدبير المستخدمين وأنواع العقود.',
            addUser: 'إضافة مستخدم', users: 'المستخدمون', addType: 'إضافة نوع عقد', types: 'أنواع العقود',
            lastName: 'الاسم العائلي', firstName: 'الاسم الشخصي', email: 'البريد الإلكتروني', password: 'كلمة المرور (8 أحرف على الأقل)',
            newPassword: 'كلمة مرور جديدة (اختياري)', chooseRole: 'اختر الدور', addUserBtn: 'إضافة المستخدم',
            active: 'نشط', inactive: 'معطّل', currentRole: 'الدور الحالي', typeName: 'اسم النوع',
            phone: 'الهاتف / واتساب', assignClient: 'ربط حساب عميل', noClient: 'لا يوجد عميل مرتبط', noContracts: 'لا توجد عقود مسجلة.',
            typeDesc: 'الوصف (اختياري)', addTypeBtn: 'إضافة النوع', save: 'حفظ',
            noUsers: 'لا يوجد مستخدمون آخرون.', noTypes: 'لا توجد أنواع عقود.',
        },
        login: {
            title: 'تسجيل الدخول', sub: 'ادخل إلى فضاء تدبير العقود.',
            tagline: 'تتبّع عقودك وصادق عليها وأرشفها في مكان واحد.',
            email: 'البريد الإلكتروني', password: 'كلمة المرور', submit: 'دخول',
            providersUnavailable: 'تسجيل Google وFacebook وMicrosoft سيُفعّل لاحقًا.',
        },
        tasks: {
            title: 'التخطيط والمهام', sub: 'نظّم مهام الشركة ومواعيدها.', add: 'إضافة مهمة', taskTitle: 'عنوان المهمة', description: 'الوصف', due: 'موعد الإنجاز', priority: 'الأولوية', assignee: 'المسؤول عن المهمة', self: 'أنا', contract: 'العقد المرتبط (اختياري)', noContract: 'لا يوجد عقد مرتبط', save: 'إنشاء المهمة', calendar: 'تقويم المواعيد', list: 'المهام', all: 'الكل', empty: 'لا توجد مهام في هذا اليوم.', clearDate: 'إلغاء تصفية التاريخ', status: 'الحالة', update: 'تحديث', low: 'منخفضة', medium: 'متوسطة', high: 'مرتفعة', todo: 'للإنجاز', inProgress: 'قيد الإنجاز', done: 'مكتملة', previous: 'الشهر السابق', next: 'الشهر التالي', today: 'اليوم', noTasks: 'لا توجد مهام مسجلة.',
        },
    },
    en: {
        brand: 'Contracts',
        menu: 'Menu',
        nav: { dashboard: 'Dashboard', newContract: 'New contract', approvals: 'Approvals', tasks: 'Planner', admin: 'Administration' },
        home: 'Home',
        breadcrumb: 'Contract management',
        logout: 'Log out',
        openMenu: 'Open menu',
        closeMenu: 'Close menu',
        themeToLight: 'Switch to light mode',
        themeToDark: 'Switch to dark mode',
        language: 'Language',
        back: 'Back to the list',
        backToContracts: 'Back to contracts',
        greeting: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' },
        subtitle: 'Here is an overview of the company’s contracts.',
        subtitleClient: 'These are the contracts linked to your account.',
        stats: {
            total: 'Total contracts', totalHint: 'All registered contracts',
            active: 'In force', activeHint: 'Currently active contracts',
            pending: 'Awaiting approval', pendingHint: 'To be reviewed by the manager',
            expiring: 'Expiring soon', expiringHint: 'Within the next 30 days',
        },
        deadlines: { title: 'Upcoming deadlines', empty: 'No upcoming deadlines.', today: 'Today' },
        list: {
            title: 'Contracts', search: 'Search by reference or title', all: 'All',
            empty: 'No contracts found.', noMatch: 'No contract matches your search.',
        },
        cols: { reference: 'Reference', title: 'Title', party: 'Counterparty', priority: 'Priority', start: 'Start', end: 'End', amount: 'Amount', status: 'Status', actions: 'Actions' },
        status: { BROUILLON: 'Draft', EN_ATTENTE: 'Pending', ACCEPTE: 'Approved', REFUSE: 'Rejected' },
        actions: { edit: 'Edit', delete: 'Delete', submit: 'Submit for approval', confirmDelete: 'Delete this contract?' },
        docs: {
            title: 'Documents', toggle: 'Documents', add: 'Add a file', sending: 'Uploading…',
            added: 'File added successfully.', loadError: 'Unable to load the files.',
            uploadError: 'The file could not be uploaded.', download: 'Download', none: 'No documents.',
        },
        notif: { title: 'Notifications', empty: 'No notifications.', new: 'New', loadError: 'Unable to load notifications.' },
        form: {
            createTitle: 'Add a contract', createSub: 'Fill in the details of the new contract.',
            editTitle: 'Edit contract', editSub: 'Update the contract details.',
            reference: 'Reference', title: 'Title', description: 'Description',
            start: 'Start date', end: 'End date', amount: 'Amount', type: 'Contract type',
            chooseType: 'Choose a type', save: 'Save', saveChanges: 'Save changes',
            partyType: 'Contracting party', partyClient: 'Client', partySupplier: 'Supplier', partyPartner: 'Partner', partyName: 'Client / supplier / partner name', partyEmail: 'Contact email', partyPhone: 'Phone / WhatsApp', portalClient: 'Linked client account (optional)', noPortalClient: 'No portal account', priority: 'Priority',
        },
        approvals: {
            title: 'Contracts to approve', sub: 'Review each contract and make a decision.',
            empty: 'No contracts awaiting approval.', comment: 'Comment',
            approve: 'Approve', reject: 'Reject', description: 'Description', noDescription: 'No description',
        },
        admin: {
            title: 'Administration', sub: 'Manage users and contract types.',
            addUser: 'Add a user', users: 'Users', addType: 'Add a contract type', types: 'Contract types',
            lastName: 'Last name', firstName: 'First name', email: 'Email', password: 'Password (8 characters minimum)',
            newPassword: 'New password (optional)', chooseRole: 'Choose a role', addUserBtn: 'Add user',
            active: 'Active', inactive: 'Disabled', currentRole: 'Current role', typeName: 'Type name',
            phone: 'Phone / WhatsApp', assignClient: 'Link a client account', noClient: 'No linked client', noContracts: 'No contracts recorded.',
            typeDesc: 'Description (optional)', addTypeBtn: 'Add type', save: 'Save',
            noUsers: 'No other users.', noTypes: 'No contract types.',
        },
        login: {
            title: 'Sign in', sub: 'Access your contract management workspace.',
            tagline: 'Track, approve and archive your contracts in one place.',
            email: 'Email address', password: 'Password', submit: 'Sign in',
            providersUnavailable: 'Google, Facebook and Microsoft sign-in will be configured later.',
        },
        tasks: {
            title: 'Planner and tasks', sub: 'Organize company work and due dates.', add: 'Add a task', taskTitle: 'Task title', description: 'Description', due: 'Due date', priority: 'Priority', assignee: 'Assigned to', self: 'Me', contract: 'Linked contract (optional)', noContract: 'No linked contract', save: 'Create task', calendar: 'Due date calendar', list: 'Tasks', all: 'All', empty: 'No tasks for this date.', clearDate: 'Clear date filter', status: 'Status', update: 'Update', low: 'Low', medium: 'Medium', high: 'High', todo: 'To do', inProgress: 'In progress', done: 'Completed', previous: 'Previous month', next: 'Next month', today: 'Today', noTasks: 'No tasks recorded.',
        },
    },
};

function readLang() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored && dict[stored]) return stored;
    } catch (e) { /* stockage indisponible */ }
    return DEFAULT_LANG;
}

function applyLang(lang) {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
    const [lang, setLangState] = useState(() => {
        const l = readLang();
        applyLang(l);
        return l;
    });

    const setLang = useCallback((next) => {
        try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* ignore */ }
        applyLang(next);
        setLangState(next);
    }, []);

    const value = useMemo(() => {
        const locale = LOCALES[lang];
        const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), dict[lang]) ?? path;
        // 'YYYY-MM-DD…' => Date locale (évite les décalages de fuseau)
        const toDate = (v) => {
            if (!v) return null;
            const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
            return new Date(y, m - 1, d);
        };
        return {
            lang, setLang, locale, dir: lang === 'ar' ? 'rtl' : 'ltr',
            t: get,
            toDate,
            fmtDate: (v) => {
                const d = toDate(v);
                return d ? d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
            },
            fmtNumber: (n, opts) => new Intl.NumberFormat(locale, opts).format(n),
            fmtAmount: (n) => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n) || 0),
            fmtDays: (n) => new Intl.RelativeTimeFormat(locale, { numeric: 'always' }).format(n, 'day'),
        };
    }, [lang, setLang]);

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
    return useContext(I18nContext);
}
