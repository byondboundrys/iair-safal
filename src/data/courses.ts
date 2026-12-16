// Migrated from active rawCourses array in ExploreAiCourses.cshtml.
export interface Course { title: string; stream: string; tab: string; level: string; weeks: number; mode: string; price: number; desc: string; url: string; }
export const courses: Course[] = [

            {
                title: 'AI for Business & Management',
                stream: 'business',
                tab: 'foundation',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live Online',
                price: 35000,
                desc: 'Use AI for smarter decisions, business strategy, automation and growth.',
                url: '/safal/AiforBusinessTrack'
            },

            {
                title: 'AI for Finance & FinTech',
                stream: 'finance',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Apply AI to financial analysis, risk management, banking and FinTech innovation.',
                url: '/safal/FinanceFintechTrack'
            },

            {
                title: 'AI for Commerce & Accounting',
                stream: 'commerce',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Use AI to transform accounting, financial reporting, commerce and business operations.',
                url: '/safal/AiForCommerceTrack'
            },

            {
                title: 'AI for Engineering & Technology',
                stream: 'engineering',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Apply AI, machine learning and data science to solve real-world engineering challenges.',
                url: '/safal/AiForEngineering'
            },

            {
                title: 'AI for Agriculture & Environmental Sciences',
                stream: 'agriculture',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Use AI for smart agriculture, environmental monitoring, prediction and sustainable solutions.',
                url: '/safal/AgricultureTrack'
            },

            {
                title: 'AI for Healthcare, Medical Sciences & Biotechnology',
                stream: 'healthcare',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Apply AI to healthcare, medical research, diagnostics, biotechnology and patient care.',
                url: '/safal/HealthcareAiTrack'
            },

            {
                title: 'AI for Education & Learning Technologies',
                stream: 'education',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Use AI to personalize learning, improve teaching and build smarter education solutions.',
                url: '/safal/AiEducationLearning'
            },

            {
                title: 'AI for Law, Governance & Public Policy',
                stream: 'law',
                tab: 'domain',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Apply AI to legal research, governance, policy analysis, compliance and public services.',
                url: '/safal/LawGovernanceTrack'
            },

            {
                title: 'AI for Media, Communication, Journalism & Creative Industries',
                stream: 'journalism',
                tab: 'foundation',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Use AI for content creation, journalism, audience insights and creative innovation.',
                url: '/safal/CommunicationJournalismTrack'
            },

            {
                title: 'AI for Hospitality, Tourism & Service Industries',
                stream: 'hospitality',
                tab: 'foundation',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Apply AI to guest experience, travel, hospitality operations and service innovation.',
                url: '/safal/HospitalityTourism'
            },

            {
                title: 'AI for Scientific Research & Emerging Technologies',
                stream: 'science',
                tab: 'foundation',
                level: 'Hybrid',
                weeks: 26,
                mode: 'Live + LMS',
                price: 35000,
                desc: 'Use AI to accelerate scientific research, data analysis, discovery and emerging technologies.',
                url: '/safal/ScientificResearch'
            }

        ];
export const streamLabels: Record<string,string> = {
            business: 'Business & Management',
            finance: 'Finance & FinTech',
            commerce: 'Commerce & Accounting',
            engineering: 'Engineering & Technology',
            agriculture: 'Agriculture & Environmental Science',
            healthcare: 'Healthcare & Medical Sciences',
            education: 'Education & Learning',
            law: 'Governance & Public Policy',
            journalism: 'Journalism & Creative',
            hospitality: 'Hospitality & Tourism',
            science: 'Scientific Research & Emerging Technologies'
        };
export const streamGlyphs: Record<string,string> = {
            business: 'bi-briefcase',
            finance: 'bi-graph-up-arrow',
            commerce: 'bi-calculator',
            engineering: 'bi-gear-wide-connected',
            agriculture: 'bi-flower3',
            healthcare: 'bi-heart-pulse',
            education: 'bi-mortarboard',
            law: 'bi-bank',
            journalism: 'bi-newspaper',
            hospitality: 'bi-building',
            science: 'bi-cpu'
        };
