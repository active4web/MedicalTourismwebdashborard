/**
 * Centralized taxonomy & localized option builders for the MadiBooking Dashboard.
 * Single source of truth aligned with Slides 4, 6, 11, 12, 13 & 14.
 */

export const getUserRoleLabels = (t) => ({
    admin: t("سوبر أدمن (كامل الصلاحيات)", "Super Admin (Full Access)", "Super Admin (Accès complet)"),
    manager: t("مدير منصة", "Platform Manager", "Responsable plateforme"),
    coordinator: t("منسق عام", "General Coordinator", "Coordinateur général"),
    case_manager: t("مدير حالة طبية", "Medical Case Manager", "Gestionnaire de cas"),
    accountant: t("محاسب (مالية وعمولات فقط)", "Accountant (Finance Only)", "Comptable"),
    support: t("دعم فني", "Technical Support", "Support technique"),
    provider_reviewer: t("مراجع مقدمي خدمة", "Provider Reviewer", "Évaluateur prestataires"),
    editor: t("محرر محتوى", "Content Editor", "Éditeur de contenu"),
    user: t("مريض / مستخدم", "Patient / User", "Patient / Utilisateur"),
    provider: t("مقدم خدمة طبية", "Medical Provider", "Prestataire médical"),
    broker: t("وسيط / وكالة", "Broker / Agency", "Courtier / Agence"),
    insurance_company: t("شركة تأمين طبي", "Health Insurance Company", "Compagnie d'assurance"),
    complementary_provider: t("مقدم خدمات مكملة", "Complementary Services Provider", "Services complémentaires"),
    transport_provider: t("مقدم خدمات الانتقالات", "Transport Services Provider", "Prestataire transport"),
    nursing_provider: t("مقدم خدمات التمريض", "Nursing Services Provider", "Prestataire soins infirmiers"),
    translation_provider: t("مقدم خدمات الترجمة الطبية", "Medical Translation Provider", "Traduction médicale"),
});

export const getRegionScopeLabels = (t) => ({
    inside_egypt: t("داخل مصر", "Inside Egypt", "En Égypte"),
    outside_egypt: t("خارج مصر", "Outside Egypt", "Hors d'Égypte"),
    both: t("داخل وخارج مصر", "Inside & Outside Egypt", "Égypte & International"),
});

export const getInternationalEntityLabels = (t) => ({
    insurance: t("شركة تأمين طبي", "Health Insurance Company", "Assureur santé"),
    hospital: t("مستشفى خارج مصر", "Hospital (Outside Egypt)", "Hôpital (Hors Égypte)"),
    center: t("مركز طبي", "Medical Center", "Centre médical"),
    clinic: t("عيادة", "Clinic", "Clinique"),
    doctor: t("طبيب متعاقد", "Contracted Doctor", "Médecin partenaire"),
    nursing: t("تمريض", "Nursing", "Soins infirmiers"),
    radiology: t("مراكز أشعة", "Radiology Center", "Centre de radiologie"),
    lab: t("معامل تحاليل", "Diagnostic Laboratory", "Laboratoire d'analyses"),
    broker: t("وسيط / وكيل طبي", "Broker / Agent", "Courtier / Agent"),
    tourism_company: t("شركة سياحة", "Tourism Company", "Agence de tourisme"),
    direct_patient: t("المريض المباشر", "Direct Patient Agreement", "Accord patient direct"),
    rep_office: t("مكتب تمثيل داخل الدولة", "Representative Office", "Bureau de représentation"),
});

export const getCaseStatusOptions = (t) => [
    { value: "", label: t("كل الحالات", "All Statuses", "Tous les statuts") },
    { value: "submitted", label: t("تم التقديم", "Submitted", "Soumis") },
    { value: "coordinator_review", label: t("مراجعة المنسق", "Coordinator Review", "Révision coordinateur") },
    { value: "sent_to_providers", label: t("مُرسلة للمستشفيات", "Sent to Providers", "Envoyé aux prestataires") },
    { value: "quoted", label: t("تم استلام عروض أسعار", "Quoted", "Devis reçu") },
    { value: "approved", label: t("معتمدة من المريض", "Approved by Patient", "Approuvé par le patient") },
    { value: "visa_flight", label: t("تأشيرة وطيران", "Visa & Flight", "Visa & Vol") },
    { value: "in_egypt", label: t("داخل مصر (العلاج)", "In Egypt (Treatment)", "En Égypte (Traitement)") },
    { value: "completed", label: t("مكتملة", "Completed", "Terminé") },
    { value: "cancelled", label: t("ملغاة", "Cancelled", "Annulé") },
];

export const getCrmStageOptions = (t) => [
    { value: "lead", label: t("عميل محتمل (Lead)", "Lead", "Prospect"), color: "#0369a1", bg: "#e0f2fe" },
    { value: "qualified", label: t("مؤهل (Qualified)", "Qualified", "Qualifié"), color: "#6d28d9", bg: "#ede9fe" },
    { value: "proposal", label: t("عرض سعر (Proposal)", "Proposal", "Proposition"), color: "#b45309", bg: "#fef3c7" },
    { value: "negotiation", label: t("تفاوض (Negotiation)", "Negotiation", "Négociation"), color: "#c2410c", bg: "#ffedd5" },
    { value: "won", label: t("تم الإغلاق بنجاح (Won)", "Won", "Gagné"), color: "#15803d", bg: "#dcfce7" },
    { value: "lost", label: t("مغلق بدون إتمام (Lost)", "Lost", "Perdu"), color: "#b91c1c", bg: "#fee2e2" },
];
