export type Language = 'en' | 'fr' | 'ln' | 'sw';

export const languageNames: Record<Language, string> = {
  en: 'English',
  fr: 'Français',
  ln: 'Lingála',
  sw: 'Kiswahili',
};

export const languageFlags: Record<Language, string> = {
  en: '🇬🇧',
  fr: '🇫🇷',
  ln: '🇨🇩',
  sw: '🇰🇪',
};

type TranslationKeys = {
  // Navigation
  'nav.home': string;
  'nav.ecosystem': string;
  'nav.biography': string;
  'nav.blueprint': string;
  'nav.contact': string;
  
  // Hero Tab
  'hero.headline': string;
  'hero.subheadline': string;
  'hero.cta.builder': string;
  'hero.cta.explore': string;
  'hero.skill.1': string;
  'hero.skill.2': string;
  'hero.skill.3': string;
  'hero.skill.4': string;
  'hero.founder': string;
  
  // Ecosystem Tab
  'eco.title': string;
  'eco.subtitle': string;
  'eco.vservices.title': string;
  'eco.vservices.desc': string;
  'eco.vservices.stat1': string;
  'eco.vservices.stat2': string;
  'eco.vservices.stack': string;
  'eco.ecordc.title': string;
  'eco.ecordc.desc': string;
  'eco.ecordc.stat1': string;
  'eco.ecordc.stat2': string;
  'eco.ecordc.stack': string;
  'eco.mychurch.title': string;
  'eco.mychurch.desc': string;
  'eco.mychurch.stat1': string;
  'eco.mychurch.stat2': string;
  'eco.mychurch.stack': string;
  'eco.henockia.title': string;
  'eco.henockia.desc': string;
  'eco.henockia.stat1': string;
  'eco.henockia.stat2': string;
  'eco.henockia.stack': string;
  'eco.viewDetails': string;
  'eco.closeDetails': string;
  'eco.architecture': string;
  'eco.techStack': string;
  'eco.analytics': string;
  
  // Biography Tab
  'bio.title': string;
  'bio.subtitle': string;
  'bio.description': string;
  'bio.timeline.founded': string;
  'bio.timeline.founded.desc': string;
  'bio.timeline.expansion': string;
  'bio.timeline.expansion.desc': string;
  'bio.timeline.ai': string;
  'bio.timeline.ai.desc': string;
  'bio.timeline.hardware': string;
  'bio.timeline.hardware.desc': string;
  'bio.timeline.vision': string;
  'bio.timeline.vision.desc': string;
  'bio.roles': string;
  'bio.role1': string;
  'bio.role2': string;
  'bio.role3': string;
  
  // Blueprint Tab
  'bp.title': string;
  'bp.subtitle': string;
  'bp.step1': string;
  'bp.step1.fullName': string;
  'bp.step1.company': string;
  'bp.step1.email': string;
  'bp.step1.phone': string;
  'bp.step1.phonePlaceholder': string;
  'bp.step2': string;
  'bp.step2.automation': string;
  'bp.step2.mobile': string;
  'bp.step2.desktop': string;
  'bp.step2.web': string;
  'bp.step2.hardware': string;
  'bp.step3': string;
  'bp.step3.projectTitle': string;
  'bp.step3.scope': string;
  'bp.step3.scopePlaceholder': string;
  'bp.step3.words': string;
  'bp.step4': string;
  'bp.step4.budget': string;
  'bp.step4.timeline': string;
  'bp.step4.months': string;
  'bp.next': string;
  'bp.prev': string;
  'bp.preview.title': string;
  'bp.preview.serial': string;
  'bp.preview.client': string;
  'bp.preview.specs': string;
  'bp.preview.project': string;
  'bp.preview.constraints': string;
  'bp.export.pdf': string;
  'bp.export.word': string;
  'bp.submit': string;
  'bp.submit.title': string;
  'bp.submit.whatsapp': string;
  'bp.submit.email': string;
  'bp.submit.whatsappDesc': string;
  'bp.submit.emailDesc': string;
  'bp.validation.required': string;
  'bp.validation.email': string;
  'bp.validation.phone': string;
  'bp.validation.minChars': string;
  'bp.keyword.tags': string;
  
  // Contact Tab
  'contact.title': string;
  'contact.subtitle': string;
  'contact.phone': string;
  'contact.email': string;
  'contact.form.name': string;
  'contact.form.email': string;
  'contact.form.subject': string;
  'contact.form.message': string;
  'contact.form.send': string;
  'contact.form.sending': string;
  'contact.form.sent': string;
  'contact.form.success': string;
  'contact.form.error': string;

  // Projects Tab
  'nav.projects': string;
  'projects.title': string;
  'projects.subtitle': string;
  'projects.all': string;
  'projects.viewLive': string;
  'projects.status.live': string;
  'projects.status.development': string;
  'projects.status.concept': string;

  // AI Assistant
  'assistant.title': string;
  'assistant.subtitle': string;
  'assistant.open': string;
  'assistant.placeholder': string;
  'assistant.greeting': string;
  'assistant.error': string;

  // Footer
  'footer.rights': string;
  'footer.founder': string;
  'footer.tagline': string;
};

const translations: Record<Language, TranslationKeys> = {
  en: {
    'nav.home': 'Neural Hub',
    'nav.ecosystem': 'Tech Ecosystem',
    'nav.biography': 'The Architect',
    'nav.blueprint': 'Blueprint Portal',
    'nav.contact': 'Contact Command',
    
    'hero.headline': 'HenoBuild: Orchestrating the Next Era of Automation and Hardware Engineering.',
    'hero.subheadline': 'Born from the singular vision of Henock Aduma Omokoko — where software intelligence meets physical machinery to forge sovereign technological ecosystems.',
    'hero.cta.builder': 'Launch Project Builder',
    'hero.cta.explore': 'Explore Ecosystem',
    'hero.skill.1': 'Industrial Automation',
    'hero.skill.2': 'Mobile Ecosystems',
    'hero.skill.3': 'Desktop Architectures',
    'hero.skill.4': 'Hardware Manufacturing',
    'hero.founder': 'Founded by Henock Aduma Omokoko',
    
    'eco.title': 'The DRC Tech Ecosystem',
    'eco.subtitle': 'A constellation of sovereign digital platforms engineered for the Democratic Republic of Congo.',
    'eco.vservices.title': 'VservicesRDC',
    'eco.vservices.desc': 'A hyper-scalable digital services and marketplace ecosystem engineered for the DRC. Connecting millions to essential services through intelligent digital infrastructure.',
    'eco.vservices.stat1': '10M+ Target Users',
    'eco.vservices.stat2': '99.9% Uptime SLA',
    'eco.vservices.stack': 'React Native, Node.js, PostgreSQL, Kubernetes, AWS',
    'eco.ecordc.title': 'EcoRDC',
    'eco.ecordc.desc': 'Eco-technological innovations, green energy grids, and smart sustainable solutions. Powering the green industrial revolution across Central Africa.',
    'eco.ecordc.stat1': '50MW Green Grid',
    'eco.ecordc.stat2': '40% Carbon Reduction',
    'eco.ecordc.stack': 'IoT, TensorFlow, Solar Tech, Edge Computing, MQTT',
    'eco.mychurch.title': 'MyChurch',
    'eco.mychurch.desc': 'Advanced cloud-based church administration, community metrics, and mobile engagement platform. Transforming spiritual communities through technology.',
    'eco.mychurch.stat1': '500+ Churches',
    'eco.mychurch.stat2': '200K+ Members',
    'eco.mychurch.stack': 'Flutter, Firebase, GraphQL, Cloud Functions, BigQuery',
    'eco.henockia.title': 'HENOCK IA',
    'eco.henockia.desc': 'Next-generation proprietary Artificial Intelligence and custom LLM automation agent. A sovereign AI built for African contexts and beyond.',
    'eco.henockia.stat1': '175B Parameters',
    'eco.henockia.stat2': '0.3s Response Time',
    'eco.henockia.stack': 'PyTorch, Transformer Architecture, CUDA, Rust, WASM',
    'eco.viewDetails': 'View Deep Analytics',
    'eco.closeDetails': 'Close Panel',
    'eco.architecture': 'System Architecture',
    'eco.techStack': 'Technology Stack',
    'eco.analytics': 'Performance Analytics',
    
    'bio.title': 'The Mind Behind the Machinery',
    'bio.subtitle': 'Henock Aduma Omokoko',
    'bio.description': 'Henock Aduma Omokoko is the Founder, CEO, and Sovereign Architect behind HenoBuild. Refusing the boundaries between software and physical hardware, Henock conceptualizes, programs, and physically builds end-to-end automation systems. His mission is to turn the Democratic Republic of Congo into a sovereign technological powerhouse by coding intelligent software and constructing heavy-duty autonomous hardware.',
    'bio.timeline.founded': '2020 — HenoBuild Founded',
    'bio.timeline.founded.desc': 'Henock launches HenoBuild as a solo venture, merging software engineering with hardware design to build integrated automation systems from the ground up.',
    'bio.timeline.expansion': '2021 — Ecosystem Expansion',
    'bio.timeline.expansion.desc': 'VservicesRDC and MyChurch are born — digital platforms serving millions across the DRC, establishing HenoBuild as a force in African tech.',
    'bio.timeline.ai': '2022 — AI Sovereignty',
    'bio.timeline.ai.desc': 'HENOCK IA project initiated — a proprietary AI system designed to operate autonomously, reducing dependency on foreign AI infrastructure.',
    'bio.timeline.hardware': '2023 — Hardware Division',
    'bio.timeline.hardware.desc': 'HenoBuild enters physical hardware manufacturing. Custom circuit boards, industrial controllers, and automation grids designed and built in-house.',
    'bio.timeline.vision': '2024 — Continental Vision',
    'bio.timeline.vision.desc': 'EcoRDC launches green energy initiatives. HenoBuild expands its vision to transform the entire African continent through sovereign technology.',
    'bio.roles': 'Core Roles',
    'bio.role1': 'Founder & CEO',
    'bio.role2': 'Lead Software Architect',
    'bio.role3': 'Hardware Engineering Lead',
    
    'bp.title': 'Interactive Project Blueprint Portal',
    'bp.subtitle': 'Design and export your custom system architecture specification.',
    'bp.step1': 'Client Metadata',
    'bp.step1.fullName': 'Full Name',
    'bp.step1.company': 'Company / Organization',
    'bp.step1.email': 'Email Address',
    'bp.step1.phone': 'Phone Number',
    'bp.step1.phonePlaceholder': '+243 9XX XXX XXX',
    'bp.step2': 'System Specifications',
    'bp.step2.automation': 'Automation Grid',
    'bp.step2.mobile': 'Mobile App',
    'bp.step2.desktop': 'Desktop Client',
    'bp.step2.web': 'Enterprise Web',
    'bp.step2.hardware': 'Hardware Prototype',
    'bp.step3': 'Project Scope',
    'bp.step3.projectTitle': 'Project Title',
    'bp.step3.scope': 'Deep Scope Description',
    'bp.step3.scopePlaceholder': 'Describe your project vision, technical requirements, and expected outcomes in detail...',
    'bp.step3.words': 'words',
    'bp.step4': 'Constraints & Budget',
    'bp.step4.budget': 'Budget Tier',
    'bp.step4.timeline': 'Timeline Matrix',
    'bp.step4.months': 'months',
    'bp.next': 'Next Step',
    'bp.prev': 'Previous',
    'bp.preview.title': 'SYSTEM ARCHITECTURE SPECIFICATION SHEET',
    'bp.preview.serial': 'Serial Number',
    'bp.preview.client': 'Client Information',
    'bp.preview.specs': 'System Specifications',
    'bp.preview.project': 'Project Definition',
    'bp.preview.constraints': 'Project Constraints',
    'bp.export.pdf': 'Download Blueprint PDF',
    'bp.export.word': 'Download Blueprint Word',
    'bp.submit': 'Submit Project',
    'bp.submit.title': 'Choose Your Routing Pipeline',
    'bp.submit.whatsapp': 'Route via WhatsApp',
    'bp.submit.email': 'Route via Email',
    'bp.submit.whatsappDesc': 'Send your blueprint directly to Henock via WhatsApp for immediate review.',
    'bp.submit.emailDesc': 'Open your email client with a pre-structured message. Attach your downloaded blueprint file.',
    'bp.validation.required': 'This field is required',
    'bp.validation.email': 'Please enter a valid email',
    'bp.validation.phone': 'Please enter a valid phone number (+243 format)',
    'bp.validation.minChars': 'Minimum 10 characters required',
    'bp.keyword.tags': 'Detected Keywords',
    
    'contact.title': 'Quantum Contact Command',
    'contact.subtitle': 'Establish a secure communication channel with HenoBuild headquarters.',
    'contact.phone': 'Direct Line',
    'contact.email': 'Secure Email',
    'contact.form.name': 'Your Name',
    'contact.form.email': 'Your Email',
    'contact.form.subject': 'Subject',
    'contact.form.message': 'Message',
    'contact.form.send': 'Transmit Message',
    'contact.form.sending': 'Transmitting...',
    'contact.form.sent': 'Transmitted!',
    'contact.form.success': 'Your message has been securely transmitted to HenoBuild.',
    'contact.form.error': 'Transmission Failed',

    'nav.projects': 'Projects',
    'projects.title': 'Deployed Projects',
    'projects.subtitle': 'A selection of systems engineered and shipped across the HenoBuild ecosystem.',
    'projects.all': 'All',
    'projects.viewLive': 'View Live',
    'projects.status.live': 'Live',
    'projects.status.development': 'In Development',
    'projects.status.concept': 'Concept',

    'assistant.title': 'HenoBuild Assistant',
    'assistant.subtitle': 'Ask me anything about HenoBuild',
    'assistant.open': 'Open assistant',
    'assistant.placeholder': 'Type your message...',
    'assistant.greeting': "Hello! I'm the HenoBuild assistant. Ask me about our projects, services, or how to start a project with Henock.",
    'assistant.error': 'Something went wrong. Please try again.',
    
    'footer.rights': 'All rights reserved.',
    'footer.founder': 'Founded by Henock Aduma Omokoko',
    'footer.tagline': 'Sovereign Technology. African Excellence.',
  },
  
  fr: {
    'nav.home': 'Hub Neural',
    'nav.ecosystem': 'Écosystème Tech',
    'nav.biography': "L'Architecte",
    'nav.blueprint': 'Portail Blueprint',
    'nav.contact': 'Contact Quantique',
    
    'hero.headline': "HenoBuild : Orchestration de la Nouvelle Ère de l'Automatisation et de l'Ingénierie Matérielle.",
    'hero.subheadline': "Né de la vision singulière de Henock Aduma Omokoko — où l'intelligence logicielle rencontre la machinerie physique pour forger des écosystèmes technologiques souverains.",
    'hero.cta.builder': 'Lancer le Constructeur',
    'hero.cta.explore': "Explorer l'Écosystème",
    'hero.skill.1': 'Automatisation Industrielle',
    'hero.skill.2': 'Écosystèmes Mobiles',
    'hero.skill.3': 'Architectures Desktop',
    'hero.skill.4': 'Fabrication Matérielle',
    'hero.founder': 'Fondé par Henock Aduma Omokoko',
    
    'eco.title': "L'Écosystème Tech RDC",
    'eco.subtitle': 'Une constellation de plateformes numériques souveraines conçues pour la République Démocratique du Congo.',
    'eco.vservices.title': 'VservicesRDC',
    'eco.vservices.desc': "Un écosystème de services numériques et de marketplace hyper-scalable conçu pour la RDC. Connectant des millions de personnes aux services essentiels grâce à une infrastructure numérique intelligente.",
    'eco.vservices.stat1': '10M+ Utilisateurs Cibles',
    'eco.vservices.stat2': '99.9% SLA Disponibilité',
    'eco.vservices.stack': 'React Native, Node.js, PostgreSQL, Kubernetes, AWS',
    'eco.ecordc.title': 'EcoRDC',
    'eco.ecordc.desc': "Innovations éco-technologiques, réseaux d'énergie verte et solutions durables intelligentes. Alimentant la révolution industrielle verte en Afrique Centrale.",
    'eco.ecordc.stat1': '50MW Réseau Vert',
    'eco.ecordc.stat2': '40% Réduction Carbone',
    'eco.ecordc.stack': 'IoT, TensorFlow, Tech Solaire, Edge Computing, MQTT',
    'eco.mychurch.title': 'MyChurch',
    'eco.mychurch.desc': "Administration ecclésiale basée sur le cloud, métriques communautaires et plateforme d'engagement mobile avancée. Transformant les communautés spirituelles par la technologie.",
    'eco.mychurch.stat1': '500+ Églises',
    'eco.mychurch.stat2': '200K+ Membres',
    'eco.mychurch.stack': 'Flutter, Firebase, GraphQL, Cloud Functions, BigQuery',
    'eco.henockia.title': 'HENOCK IA',
    'eco.henockia.desc': "Intelligence Artificielle propriétaire de nouvelle génération et agent d'automatisation LLM personnalisé. Une IA souveraine conçue pour les contextes africains et au-delà.",
    'eco.henockia.stat1': '175B Paramètres',
    'eco.henockia.stat2': '0.3s Temps de Réponse',
    'eco.henockia.stack': 'PyTorch, Architecture Transformer, CUDA, Rust, WASM',
    'eco.viewDetails': 'Voir les Analyses',
    'eco.closeDetails': 'Fermer le Panneau',
    'eco.architecture': 'Architecture Système',
    'eco.techStack': 'Stack Technologique',
    'eco.analytics': 'Analytique de Performance',
    
    'bio.title': "L'Esprit Derrière la Machinerie",
    'bio.subtitle': 'Henock Aduma Omokoko',
    'bio.description': "Henock Aduma Omokoko est le Fondateur, PDG et Architecte Souverain derrière HenoBuild. Refusant les frontières entre logiciel et matériel physique, Henock conçoit, programme et construit physiquement des systèmes d'automatisation de bout en bout. Sa mission est de transformer la République Démocratique du Congo en une puissance technologique souveraine en codant des logiciels intelligents et en construisant du matériel autonome robuste.",
    'bio.timeline.founded': '2020 — HenoBuild Fondé',
    'bio.timeline.founded.desc': "Henock lance HenoBuild comme entreprise solo, fusionnant l'ingénierie logicielle avec la conception matérielle pour construire des systèmes d'automatisation intégrés.",
    'bio.timeline.expansion': '2021 — Expansion de l\'Écosystème',
    'bio.timeline.expansion.desc': "VservicesRDC et MyChurch naissent — des plateformes numériques servant des millions à travers la RDC, établissant HenoBuild comme une force de la tech africaine.",
    'bio.timeline.ai': '2022 — Souveraineté IA',
    'bio.timeline.ai.desc': "Projet HENOCK IA initié — un système IA propriétaire conçu pour fonctionner de manière autonome, réduisant la dépendance aux infrastructures IA étrangères.",
    'bio.timeline.hardware': '2023 — Division Matérielle',
    'bio.timeline.hardware.desc': "HenoBuild entre dans la fabrication matérielle physique. Cartes de circuit personnalisées, contrôleurs industriels et grilles d'automatisation conçus et construits en interne.",
    'bio.timeline.vision': '2024 — Vision Continentale',
    'bio.timeline.vision.desc': "EcoRDC lance des initiatives d'énergie verte. HenoBuild étend sa vision pour transformer tout le continent africain par la technologie souveraine.",
    'bio.roles': 'Rôles Principaux',
    'bio.role1': 'Fondateur & PDG',
    'bio.role2': 'Architecte Logiciel Principal',
    'bio.role3': "Directeur Ingénierie Matérielle",
    
    'bp.title': 'Portail Blueprint Interactif',
    'bp.subtitle': 'Concevez et exportez votre spécification d\'architecture système personnalisée.',
    'bp.step1': 'Métadonnées Client',
    'bp.step1.fullName': 'Nom Complet',
    'bp.step1.company': 'Entreprise / Organisation',
    'bp.step1.email': 'Adresse Email',
    'bp.step1.phone': 'Numéro de Téléphone',
    'bp.step1.phonePlaceholder': '+243 9XX XXX XXX',
    'bp.step2': 'Spécifications Système',
    'bp.step2.automation': "Grille d'Automatisation",
    'bp.step2.mobile': 'Application Mobile',
    'bp.step2.desktop': 'Client Desktop',
    'bp.step2.web': 'Web Entreprise',
    'bp.step2.hardware': 'Prototype Matériel',
    'bp.step3': 'Portée du Projet',
    'bp.step3.projectTitle': 'Titre du Projet',
    'bp.step3.scope': 'Description Détaillée',
    'bp.step3.scopePlaceholder': 'Décrivez la vision de votre projet, les exigences techniques et les résultats attendus en détail...',
    'bp.step3.words': 'mots',
    'bp.step4': 'Contraintes & Budget',
    'bp.step4.budget': 'Niveau de Budget',
    'bp.step4.timeline': 'Matrice Temporelle',
    'bp.step4.months': 'mois',
    'bp.next': 'Étape Suivante',
    'bp.prev': 'Précédent',
    'bp.preview.title': "FEUILLE DE SPÉCIFICATION D'ARCHITECTURE SYSTÈME",
    'bp.preview.serial': 'Numéro de Série',
    'bp.preview.client': 'Informations Client',
    'bp.preview.specs': 'Spécifications Système',
    'bp.preview.project': 'Définition du Projet',
    'bp.preview.constraints': 'Contraintes du Projet',
    'bp.export.pdf': 'Télécharger Blueprint PDF',
    'bp.export.word': 'Télécharger Blueprint Word',
    'bp.submit': 'Soumettre le Projet',
    'bp.submit.title': 'Choisissez Votre Pipeline de Routage',
    'bp.submit.whatsapp': 'Routage via WhatsApp',
    'bp.submit.email': 'Routage via Email',
    'bp.submit.whatsappDesc': 'Envoyez votre blueprint directement à Henock via WhatsApp pour une révision immédiate.',
    'bp.submit.emailDesc': 'Ouvrez votre client email avec un message pré-structuré. Joignez votre fichier blueprint téléchargé.',
    'bp.validation.required': 'Ce champ est obligatoire',
    'bp.validation.email': 'Veuillez entrer un email valide',
    'bp.validation.phone': 'Veuillez entrer un numéro valide (format +243)',
    'bp.validation.minChars': 'Minimum 10 caractères requis',
    'bp.keyword.tags': 'Mots-clés Détectés',
    
    'contact.title': 'Commande de Contact Quantique',
    'contact.subtitle': 'Établissez un canal de communication sécurisé avec le siège de HenoBuild.',
    'contact.phone': 'Ligne Directe',
    'contact.email': 'Email Sécurisé',
    'contact.form.name': 'Votre Nom',
    'contact.form.email': 'Votre Email',
    'contact.form.subject': 'Sujet',
    'contact.form.message': 'Message',
    'contact.form.send': 'Transmettre le Message',
    'contact.form.sending': 'Transmission...',
    'contact.form.sent': 'Transmis !',
    'contact.form.success': 'Votre message a été transmis en toute sécurité à HenoBuild.',
    'contact.form.error': 'Échec de la transmission',

    'nav.projects': 'Projets',
    'projects.title': 'Projets Déployés',
    'projects.subtitle': "Une sélection de systèmes conçus et livrés au sein de l'écosystème HenoBuild.",
    'projects.all': 'Tous',
    'projects.viewLive': 'Voir en ligne',
    'projects.status.live': 'En ligne',
    'projects.status.development': 'En développement',
    'projects.status.concept': 'Concept',

    'assistant.title': 'Assistant HenoBuild',
    'assistant.subtitle': 'Posez-moi vos questions sur HenoBuild',
    'assistant.open': "Ouvrir l'assistant",
    'assistant.placeholder': 'Écrivez votre message...',
    'assistant.greeting': "Bonjour ! Je suis l'assistant HenoBuild. Posez-moi des questions sur nos projets, nos services ou comment démarrer un projet avec Henock.",
    'assistant.error': "Une erreur s'est produite. Veuillez réessayer.",
    
    'footer.rights': 'Tous droits réservés.',
    'footer.founder': 'Fondé par Henock Aduma Omokoko',
    'footer.tagline': 'Technologie Souveraine. Excellence Africaine.',
  },
  
  ln: {
    'nav.home': 'Hub ya Neural',
    'nav.ecosystem': 'Ecosysteme ya Tech',
    'nav.biography': 'Mokeli',
    'nav.blueprint': 'Portail ya Blueprint',
    'nav.contact': 'Contact ya Quantique',
    
    'hero.headline': 'HenoBuild: Kolanda époque ya sika ya automatisation pe ingénierie ya matériel.',
    'hero.subheadline': 'Abotama na vision ya Henock Aduma Omokoko — wapi intelligence ya logiciel ekutani na machine physique mpo na kosala écosystèmes ya technologie souveraine.',
    'hero.cta.builder': 'Kobanda Constructeur',
    'hero.cta.explore': 'Kotala Écosystème',
    'hero.skill.1': 'Automatisation ya Industrie',
    'hero.skill.2': 'Écosystèmes ya Mobile',
    'hero.skill.3': 'Architectures ya Desktop',
    'hero.skill.4': 'Fabrication ya Matériel',
    'hero.founder': 'Efandi na Henock Aduma Omokoko',
    
    'eco.title': 'Écosystème Tech ya RDC',
    'eco.subtitle': 'Constellation ya plateformes numériques souveraines esalemi mpo na République Démocratique du Congo.',
    'eco.vservices.title': 'VservicesRDC',
    'eco.vservices.desc': 'Écosystème ya services numériques pe marketplace hyper-scalable esalemi mpo na RDC. Ko connecter millions na services essentiels na infrastructure numérique intelligente.',
    'eco.vservices.stat1': '10M+ Baseurs Cibles',
    'eco.vservices.stat2': '99.9% SLA Disponibilité',
    'eco.vservices.stack': 'React Native, Node.js, PostgreSQL, Kubernetes, AWS',
    'eco.ecordc.title': 'EcoRDC',
    'eco.ecordc.desc': 'Innovations éco-technologiques, réseaux ya énergie verte pe solutions durables intelligentes. Kopesa énergie na révolution industrielle verte ya Afrique Centrale.',
    'eco.ecordc.stat1': '50MW Réseau Vert',
    'eco.ecordc.stat2': '40% Réduction Carbone',
    'eco.ecordc.stack': 'IoT, TensorFlow, Tech Solaire, Edge Computing, MQTT',
    'eco.mychurch.title': 'MyChurch',
    'eco.mychurch.desc': 'Administration ya eglise na cloud, métriques ya communauté pe plateforme ya engagement mobile. Kotransformer communautés spirituelles na technologie.',
    'eco.mychurch.stat1': '500+ Eglises',
    'eco.mychurch.stat2': '200K+ Membres',
    'eco.mychurch.stack': 'Flutter, Firebase, GraphQL, Cloud Functions, BigQuery',
    'eco.henockia.title': 'HENOCK IA',
    'eco.henockia.desc': 'Intelligence Artificielle propriétaire ya génération sika pe agent ya automatisation LLM. IA souveraine esalemi mpo na contextes africains pe koleka.',
    'eco.henockia.stat1': '175B Paramètres',
    'eco.henockia.stat2': '0.3s Temps ya Réponse',
    'eco.henockia.stack': 'PyTorch, Architecture Transformer, CUDA, Rust, WASM',
    'eco.viewDetails': 'Kotala Analyses',
    'eco.closeDetails': 'Ko fermer Panneau',
    'eco.architecture': 'Architecture Système',
    'eco.techStack': 'Stack Technologique',
    'eco.analytics': 'Analytique ya Performance',
    
    'bio.title': 'Molakisi oyo azali sima ya Machine',
    'bio.subtitle': 'Henock Aduma Omokoko',
    'bio.description': 'Henock Aduma Omokoko azali Fondateur, PDG pe Architecte Souverain ya HenoBuild. Kopekisa frontières kati ya logiciel pe matériel physique, Henock azali ko concevoir, ko programmer pe ko construire physiquement ba systèmes d\'automatisation complets. Mission na ye ezali ko transformer République Démocratique du Congo en puissance technologique souveraine na ko coder ba logiciels intelligents pe ko construire matériel autonome solide.',
    'bio.timeline.founded': '2020 — HenoBuild Efandi',
    'bio.timeline.founded.desc': 'Henock alance HenoBuild comme entreprise solo, ko fusionner ingénierie logicielle na conception matérielle mpo na kosala ba systèmes d\'automatisation intégrés.',
    'bio.timeline.expansion': '2021 — Expansion ya Écosystème',
    'bio.timeline.expansion.desc': 'VservicesRDC pe MyChurch mibotami — ba plateformes numériques ko servir millions na RDC, ko établir HenoBuild comme force ya tech africaine.',
    'bio.timeline.ai': '2022 — Souveraineté IA',
    'bio.timeline.ai.desc': 'Projet HENOCK IA ebandi — système IA propriétaire esalemi mpo na ko fonctionner de manière autonome, ko réduire dépendance na infrastructures IA étrangères.',
    'bio.timeline.hardware': '2023 — Division Matérielle',
    'bio.timeline.hardware.desc': 'HenoBuild e entrer na fabrication matérielle physique. Ba cartes ya circuit personnalisées, contrôleurs industriels pe grilles d\'automatisation esalemi na interne.',
    'bio.timeline.vision': '2024 — Vision Continentale',
    'bio.timeline.vision.desc': 'EcoRDC elance initiatives ya énergie verte. HenoBuild e étendre vision na ye mpo na ko transformer continent africain entier na technologie souveraine.',
    'bio.roles': 'Rôles Principaux',
    'bio.role1': 'Fondateur & PDG',
    'bio.role2': 'Architecte Logiciel Principal',
    'bio.role3': 'Directeur Ingénierie Matérielle',
    
    'bp.title': 'Portail Blueprint Interactif',
    'bp.subtitle': 'Ko concevoir pe exporter spécification ya architecture système personnalisée.',
    'bp.step1': 'Métadonnées Client',
    'bp.step1.fullName': 'Nkombo ya Mobimba',
    'bp.step1.company': 'Entreprise / Organisation',
    'bp.step1.email': 'Adresse Email',
    'bp.step1.phone': 'Numéro ya Téléphone',
    'bp.step1.phonePlaceholder': '+243 9XX XXX XXX',
    'bp.step2': 'Spécifications Système',
    'bp.step2.automation': 'Grille ya Automatisation',
    'bp.step2.mobile': 'Application Mobile',
    'bp.step2.desktop': 'Client Desktop',
    'bp.step2.web': 'Web Entreprise',
    'bp.step2.hardware': 'Prototype Matériel',
    'bp.step3': 'Portée ya Projet',
    'bp.step3.projectTitle': 'Titre ya Projet',
    'bp.step3.scope': 'Description Détaillée',
    'bp.step3.scopePlaceholder': 'Ko décrire vision ya projet na yo, ba exigences techniques pe ba résultats attendus en détail...',
    'bp.step3.words': 'ba mots',
    'bp.step4': 'Contraintes & Budget',
    'bp.step4.budget': 'Niveau ya Budget',
    'bp.step4.timeline': 'Matrice Temporelle',
    'bp.step4.months': 'ba mois',
    'bp.next': 'Étape Suivante',
    'bp.prev': 'Précédent',
    'bp.preview.title': 'FEUILLE YA SPÉCIFICATION D\'ARCHITECTURE SYSTÈME',
    'bp.preview.serial': 'Numéro ya Série',
    'bp.preview.client': 'Informations Client',
    'bp.preview.specs': 'Spécifications Système',
    'bp.preview.project': 'Définition ya Projet',
    'bp.preview.constraints': 'Contraintes ya Projet',
    'bp.export.pdf': 'Ko télécharger Blueprint PDF',
    'bp.export.word': 'Ko télécharger Blueprint Word',
    'bp.submit': 'Ko soumettre Projet',
    'bp.submit.title': 'Pona Pipeline na Yo ya Routage',
    'bp.submit.whatsapp': 'Routage na WhatsApp',
    'bp.submit.email': 'Routage na Email',
    'bp.submit.whatsappDesc': 'Ko envoyer blueprint na yo directement na Henock na WhatsApp mpo na révision immédiate.',
    'bp.submit.emailDesc': 'Ko ouvrir client email na yo na message pré-structuré. Ko attacher fichier blueprint oyo osuki télécharger.',
    'bp.validation.required': 'Champ oyo esengeli',
    'bp.validation.email': 'Ko entrer email valide',
    'bp.validation.phone': 'Ko entrer numéro valide (format +243)',
    'bp.validation.minChars': 'Minimum 10 caractères esengeli',
    'bp.keyword.tags': 'Ba Mots-clés Oyo Emonani',
    
    'contact.title': 'Commande ya Contact Quantique',
    'contact.subtitle': 'Ko établir canal ya communication sécurisé na siège ya HenoBuild.',
    'contact.phone': 'Ligne Directe',
    'contact.email': 'Email Sécurisé',
    'contact.form.name': 'Nkombo na Yo',
    'contact.form.email': 'Email na Yo',
    'contact.form.subject': 'Sujet',
    'contact.form.message': 'Message',
    'contact.form.send': 'Ko transmettre Message',
    'contact.form.sending': 'Transmission...',
    'contact.form.sent': 'Etransmi!',
    'contact.form.success': 'Message na yo etransmi na sécurité na HenoBuild.',
    'contact.form.error': 'Transmission elongi te',

    'nav.projects': 'Misala',
    'projects.title': 'Misala Esalema',
    'projects.subtitle': 'Ndambo ya ba systèmes oyo esalema mpe ebimisami na kati ya écosystème HenoBuild.',
    'projects.all': 'Nyonso',
    'projects.viewLive': 'Tala na ligne',
    'projects.status.live': 'Na ligne',
    'projects.status.development': 'Ezali kosalema',
    'projects.status.concept': 'Concept',

    'assistant.title': 'Mosungi HenoBuild',
    'assistant.subtitle': 'Tuna ngai nyonso na ntina ya HenoBuild',
    'assistant.open': 'Fungola mosungi',
    'assistant.placeholder': 'Koma message na yo...',
    'assistant.greeting': 'Mbote! Nazali mosungi ya HenoBuild. Tuna ngai na ntina ya misala na biso, ba services, to ndenge ya kobanda projet na Henock.',
    'assistant.error': 'Likambo esalemi mabe. Meka lisusu.',
    
    'footer.rights': 'Ba droits nyonso e réservé.',
    'footer.founder': 'Efandi na Henock Aduma Omokoko',
    'footer.tagline': 'Technologie Souveraine. Excellence Africaine.',
  },
  
  sw: {
    'nav.home': 'Hub ya Neural',
    'nav.ecosystem': 'Mfumo wa Teknolojia',
    'nav.biography': 'Mjenzi',
    'nav.blueprint': 'Portal ya Blueprint',
    'nav.contact': 'Mawasiliano ya Quantum',
    
    'hero.headline': 'HenoBuild: Kuongoza Zama Mpya ya Otomatiki na Uhandisi wa Vifaa.',
    'hero.subheadline': 'Kuzaliwa kutoka kwa dira ya Henock Aduma Omokoko — ambapo akili ya programu inakutana na mashine ya kimwili kuunda mifumo ya teknolojia ya mamlaka.',
    'hero.cta.builder': 'Anzisha Mjenzi wa Mradi',
    'hero.cta.explore': 'Chunguza Mfumo',
    'hero.skill.1': 'Otomatiki ya Viwanda',
    'hero.skill.2': 'Mifumo ya Simu',
    'hero.skill.3': 'Miundo ya Desktop',
    'hero.skill.4': 'Utengenezaji wa Vifaa',
    'hero.founder': 'Ilianzishwa na Henock Aduma Omokoko',
    
    'eco.title': 'Mfumo wa Teknolojia wa DRC',
    'eco.subtitle': 'Mkunganiko wa majukwaa ya kidijitali ya mamlaka yaliyoundwa kwa Jamhuri ya Kidemokrasia ya Congo.',
    'eco.vservices.title': 'VservicesRDC',
    'eco.vservices.desc': 'Mfumo wa huduma za kidijitali na soko la hyper-scalable ulioundwa kwa DRC. Kuunganisha mamilioni na huduma muhimu kupitia miundombinu ya kidijitali ya akili.',
    'eco.vservices.stat1': '10M+ Watumiaji Lengo',
    'eco.vservices.stat2': '99.9% SLA Ya Uendeshaji',
    'eco.vservices.stack': 'React Native, Node.js, PostgreSQL, Kubernetes, AWS',
    'eco.ecordc.title': 'EcoRDC',
    'eco.ecordc.desc': 'Ubunifu wa teknolojia ya kijani, mtandao wa nishati ya kijani, na suluhisho endelevu za akili. Kusukuma mapinduzi ya viwanda ya kijani katika Afrika ya Kati.',
    'eco.ecordc.stat1': '50MW Mtandao wa Kijani',
    'eco.ecordc.stat2': '40% Upungufu wa Kaboni',
    'eco.ecordc.stack': 'IoT, TensorFlow, Teknolojia ya Jua, Edge Computing, MQTT',
    'eco.mychurch.title': 'MyChurch',
    'eco.mychurch.desc': 'Utawala wa kanisa wa hali ya juu unaotumia wingu, vipimo vya jamii, na jukwaa la ushiriki wa simu. Kubadilisha jumuiya za kiroho kupitia teknolojia.',
    'eco.mychurch.stat1': '500+ Makanisa',
    'eco.mychurch.stat2': '200K+ Wanachama',
    'eco.mychurch.stack': 'Flutter, Firebase, GraphQL, Cloud Functions, BigQuery',
    'eco.henockia.title': 'HENOCK IA',
    'eco.henockia.desc': 'Akili Bandia ya kizazi kipya ya kipekee na wakala wa otomatiki wa LLM wa kibinafsi. AI ya mamlaka iliyojengwa kwa muktadha wa Afrika na zaidi.',
    'eco.henockia.stat1': '175B Vigezo',
    'eco.henockia.stat2': '0.3s Muda wa Jibu',
    'eco.henockia.stack': 'PyTorch, Miundo ya Transformer, CUDA, Rust, WASM',
    'eco.viewDetails': 'Tazama Uchambuzi Wa Kina',
    'eco.closeDetails': 'Funga Paneli',
    'eco.architecture': 'Miundo ya Mfumo',
    'eco.techStack': 'Teknolojia Zilizotumika',
    'eco.analytics': 'Uchambuzi wa Utendaji',
    
    'bio.title': 'Akili Nyuma ya Mashine',
    'bio.subtitle': 'Henock Aduma Omokoko',
    'bio.description': 'Henock Aduma Omokoko ni Mwanzilishi, Mkurugenzi Mkuu, na Mjenzi Mkuu wa HenoBuild. Akikataa mipaka kati ya programu na vifaa vya kimwili, Henock anaunda, kuandika programu, na kujenga kimwili mifumo ya otomatiki kamili. Dhamira yake ni kubadilisha Jamhuri ya Kidemokrasia ya Congo kuwa nguvu ya teknolojia ya mamlaka kwa kuandika programu za akili na kujenga vifaa vigumu vya kujitegemea.',
    'bio.timeline.founded': '2020 — HenoBuild Ilianzishwa',
    'bio.timeline.founded.desc': 'Henock anazindua HenoBuild kama shughuli ya kibinafsi, akiunganisha uhandisi wa programu na muundo wa vifaa kujenga mifumo ya otomatiki kamili.',
    'bio.timeline.expansion': '2021 — Upanuzi wa Mfumo',
    'bio.timeline.expansion.desc': 'VservicesRDC na MyChurch zinazaliwa — majukwaa ya kidijitali yanasaidia mamilioni kote DRC, kuthibitisha HenoBuild kama nguvu katika teknolojia ya Afrika.',
    'bio.timeline.ai': '2022 — Mamlaka ya AI',
    'bio.timeline.ai.desc': 'Mradi wa HENOCK IA unaanzishwa — mfumo wa AI wa kipekee ulioundwa kufanya kazi kwa kujitegemea, kupunguza utegemezi kwa miundombinu ya AI ya kigeni.',
    'bio.timeline.hardware': '2023 — Idara ya Vifaa',
    'bio.timeline.hardware.desc': 'HenoBuild inaingia katika utengenezaji wa vifaa vya kimwili. Bodi za mzunguko za kibinafsi, vidhibiti vya viwanda, na mtandao wa otomatiki zimeundwa na kujengwa ndani.',
    'bio.timeline.vision': '2024 — Diraa ya Bara',
    'bio.timeline.vision.desc': 'EcoRDC inazindua mipango ya nishati ya kijani. HenoBuild inapanua diraa yake kubadilisha bara la Afrika nzima kupitia teknolojia ya mamlaka.',
    'bio.roles': 'Majukumu Makuu',
    'bio.role1': 'Mwanzilishi & Mkurugenzi Mkuu',
    'bio.role2': 'Mjenzi Mkuu wa Programu',
    'bio.role3': 'Mkuu wa Uhandisi wa Vifaa',
    
    'bp.title': 'Portal ya Blueprint ya Mradi',
    'bp.subtitle': 'Buni na uhamishe tamko lako la mfumo wa ujenzi wa kibinafsi.',
    'bp.step1': 'Taarifa za Mteja',
    'bp.step1.fullName': 'Jina Kamili',
    'bp.step1.company': 'Kampuni / Shirika',
    'bp.step1.email': 'Anwani ya Barua Pepe',
    'bp.step1.phone': 'Nambari ya Simu',
    'bp.step1.phonePlaceholder': '+243 9XX XXX XXX',
    'bp.step2': 'Vipengele vya Mfumo',
    'bp.step2.automation': 'Mtandao wa Otomatiki',
    'bp.step2.mobile': 'Programu ya Simu',
    'bp.step2.desktop': 'Programu ya Desktop',
    'bp.step2.web': 'Wavuti ya Biashara',
    'bp.step2.hardware': 'Prototype ya Vifaa',
    'bp.step3': 'Upeo wa Mradi',
    'bp.step3.projectTitle': 'Kichwa cha Mradi',
    'bp.step3.scope': 'Maelezo ya Kina',
    'bp.step3.scopePlaceholder': 'Eleza diraa ya mradi wako, mahitaji ya kiufundi, na matokeo unayotarajia kwa kina...',
    'bp.step3.words': 'maneno',
    'bp.step4': 'Vikwazo & Bajeti',
    'bp.step4.budget': 'Kiwango cha Bajeti',
    'bp.step4.timeline': 'Mpangilio wa Muda',
    'bp.step4.months': 'miezi',
    'bp.next': 'Hatua Inayofuata',
    'bp.prev': 'Iliyopita',
    'bp.preview.title': 'KARATASI YA TAMKO LA MFUMO WA UJENZI',
    'bp.preview.serial': 'Nambari ya Serial',
    'bp.preview.client': 'Taarifa za Mteja',
    'bp.preview.specs': 'Vipengele vya Mfumo',
    'bp.preview.project': 'Ufafanuzi wa Mradi',
    'bp.preview.constraints': 'Vikwazo vya Mradi',
    'bp.export.pdf': 'Pakua Blueprint PDF',
    'bp.export.word': 'Pakua Blueprint Word',
    'bp.submit': 'Wasilisha Mradi',
    'bp.submit.title': 'Chagua Njia ya Kusambaza',
    'bp.submit.whatsapp': 'Tuma kupitia WhatsApp',
    'bp.submit.email': 'Tuma kupitia Barua Pepe',
    'bp.submit.whatsappDesc': 'Tuma blueprint yako moja kwa moja kwa Henock kupitia WhatsApp kwa ukaguzi wa haraka.',
    'bp.submit.emailDesc': 'Fungua programu yako ya barua pepe na ujumbe ulioandaliwa. Ambatisha faili ya blueprint uliyopakua.',
    'bp.validation.required': 'Sehemu hii inahitajika',
    'bp.validation.email': 'Tafadhali ingiza barua pepe halali',
    'bp.validation.phone': 'Tafadhali ingiza nambari halali (muundo +243)',
    'bp.validation.minChars': 'Angalau herufi 10 zinahitajika',
    'bp.keyword.tags': 'Maneno muhimu yaliyogunduliwa',
    
    'contact.title': 'Amri ya Mawasiliano ya Quantum',
    'contact.subtitle': 'Kuanzisha njia ya mawasiliano salama na makao makuu ya HenoBuild.',
    'contact.phone': 'Mstari wa Moja kwa Moja',
    'contact.email': 'Barua Pepe Salama',
    'contact.form.name': 'Jina Lako',
    'contact.form.email': 'Barua Pepe Yako',
    'contact.form.subject': 'Mada',
    'contact.form.message': 'Ujumbe',
    'contact.form.send': 'Tuma Ujumbe',
    'contact.form.sending': 'Inatuma...',
    'contact.form.sent': 'Imetumwa!',
    'contact.form.success': 'Ujumbe wako umetumwa kwa usalama kwa HenoBuild.',
    'contact.form.error': 'Utumaji umeshindwa',

    'nav.projects': 'Miradi',
    'projects.title': 'Miradi Iliyotekelezwa',
    'projects.subtitle': 'Uteuzi wa mifumo iliyobuniwa na kutolewa katika mfumo wa HenoBuild.',
    'projects.all': 'Yote',
    'projects.viewLive': 'Tazama moja kwa moja',
    'projects.status.live': 'Hai',
    'projects.status.development': 'Inaendelezwa',
    'projects.status.concept': 'Dhana',

    'assistant.title': 'Msaidizi wa HenoBuild',
    'assistant.subtitle': 'Niulize chochote kuhusu HenoBuild',
    'assistant.open': 'Fungua msaidizi',
    'assistant.placeholder': 'Andika ujumbe wako...',
    'assistant.greeting': 'Habari! Mimi ni msaidizi wa HenoBuild. Niulize kuhusu miradi yetu, huduma, au jinsi ya kuanza mradi na Henock.',
    'assistant.error': 'Hitilafu imetokea. Tafadhali jaribu tena.',
    
    'footer.rights': 'Haki zote zimehifadhiwa.',
    'footer.founder': 'Ilianzishwa na Henock Aduma Omokoko',
    'footer.tagline': 'Teknolojia ya Mamlaka. Ubora wa Afrika.',
  },
};

export function getTranslation(lang: Language, key: keyof TranslationKeys): string {
  return translations[lang]?.[key] || translations.en[key] || key;
}

export function t(lang: Language, key: keyof TranslationKeys): string {
  return getTranslation(lang, key);
}

export default translations;
