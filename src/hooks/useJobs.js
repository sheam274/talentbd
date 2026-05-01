/**
 * useJobs — Custom hook for fetching live jobs
 *
 * Uses the Adzuna API (free tier: 250 req/month).
 * Sign up at: https://developer.adzuna.com/
 *
 * ✅ How to set up:
 * 1. Create a .env file in your project root
 * 2. Add: VITE_ADZUNA_APP_ID=your_app_id
 * 3. Add: VITE_ADZUNA_API_KEY=your_api_key
 *
 * ⚠️ Common reasons jobs don't load:
 *  - API key missing or wrong
 *  - CORS — must call from backend or use a proxy
 *  - Adzuna doesn't support "bd" country code (use "in" or "gb" for demo)
 *  - Free tier quota exceeded
 *
 * 💡 For Bangladesh-specific jobs, the app also merges
 *    curated static BD jobs as a reliable fallback.
 */

import { useState, useEffect, useCallback } from 'react'

const ADZUNA_APP_ID  = import.meta.env.VITE_ADZUNA_APP_ID
const ADZUNA_API_KEY = import.meta.env.VITE_ADZUNA_API_KEY

// Supported country codes by Adzuna
// BD is not supported directly — we use "in" (India/South Asia) + static BD jobs
const ADZUNA_COUNTRY = 'in'
const ADZUNA_BASE    = `https://api.adzuna.com/v1/api/jobs/${ADZUNA_COUNTRY}/search`

// Static curated Bangladesh jobs — always available as fallback/base
const BD_STATIC_JOBS = [
  {
    id: 'bd-001',
    title: 'Frontend Developer (React)',
    company: { display_name: 'bKash Limited' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Build and maintain responsive user interfaces using React.js. Work with REST APIs, implement state management, and collaborate with backend teams.',
    salary_min: 40000,
    salary_max: 70000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-002',
    title: 'Backend Engineer (Node.js)',
    company: { display_name: 'Shohoz' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Design and develop scalable RESTful APIs. Experience with MongoDB, PostgreSQL, and microservices architecture required.',
    salary_min: 50000,
    salary_max: 85000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-003',
    title: 'Data Analyst',
    company: { display_name: 'Grameenphone' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Analyze large datasets, build dashboards, and derive business insights. Python, SQL, and Power BI skills preferred.',
    salary_min: 35000,
    salary_max: 60000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-004',
    title: 'UI/UX Designer',
    company: { display_name: 'BJIT Group' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Create wireframes, prototypes, and high-fidelity designs for web and mobile apps. Proficiency in Figma required.',
    salary_min: 30000,
    salary_max: 55000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'Creative & Design Jobs' },
    source: 'local',
  },
  {
    id: 'bd-005',
    title: 'Full Stack Developer',
    company: { display_name: 'Brain Station 23' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Develop end-to-end web applications using MERN stack. Strong JavaScript fundamentals and team collaboration skills required.',
    salary_min: 55000,
    salary_max: 90000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-006',
    title: 'DevOps Engineer',
    company: { display_name: 'Robi Axiata' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Manage CI/CD pipelines, Docker containers, Kubernetes clusters, and AWS infrastructure. Experience with Terraform is a plus.',
    salary_min: 60000,
    salary_max: 100000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-007',
    title: 'Python Developer (ML/AI)',
    company: { display_name: 'DataSoft Systems' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Build machine learning models and data pipelines. Experience with TensorFlow, scikit-learn, and NLP is required.',
    salary_min: 50000,
    salary_max: 85000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
  {
    id: 'bd-008',
    title: 'Project Manager (IT)',
    company: { display_name: 'Samsung R&D BD' },
    location: { display_name: 'Dhaka, Bangladesh' },
    description: 'Lead software projects from planning to delivery. PMP or PRINCE2 certification preferred. Agile/Scrum experience required.',
    salary_min: 70000,
    salary_max: 120000,
    contract_type: 'permanent',
    created: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    redirect_url: '#',
    category: { label: 'IT Jobs' },
    source: 'local',
  },
]

/**
 * Fetch live jobs from Adzuna API
 * Returns empty array (not an error) if API keys are not configured,
 * so the app always shows at least static BD jobs.
 */
async function fetchAdzunaJobs(query = 'software developer', page = 1) {
  // Guard: if no API keys, skip live fetch gracefully
  if (!ADZUNA_APP_ID || !ADZUNA_API_KEY) {
    console.info('[TalentBD] Adzuna API keys not configured. Showing curated BD jobs only.')
    return []
  }

  const params = new URLSearchParams({
    app_id:    ADZUNA_APP_ID,
    app_key:   ADZUNA_API_KEY,
    results_per_page: 10,
    what:      query,
    where:     'Bangladesh',
    page,
  })

  const url = `${ADZUNA_BASE}/${page}?${params}`

  const res = await fetch(url)

  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(`Adzuna API error ${res.status}: ${errorText}`)
  }

  const data = await res.json()
  return (data.results || []).map(job => ({ ...job, source: 'live' }))
}

/**
 * useJobs hook
 *
 * @param {object} options
 * @param {string} options.query   - search keyword
 * @param {string} options.filter  - category filter ('all' | 'IT Jobs' | ...)
 * @returns {{ jobs, loading, error, refetch }}
 */
export function useJobs({ query = '', filter = 'all' } = {}) {
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Always load static BD jobs immediately
      const staticJobs = BD_STATIC_JOBS

      // Try to fetch live jobs on top
      let liveJobs = []
      try {
        liveJobs = await fetchAdzunaJobs(query || 'developer')
      } catch (liveErr) {
        console.warn('[TalentBD] Live job fetch failed:', liveErr.message)
        // Not a fatal error — static jobs still show
      }

      // Merge: live jobs first, then static BD jobs
      const merged = [...liveJobs, ...staticJobs]

      // Apply category filter
      const filtered = filter === 'all'
        ? merged
        : merged.filter(j =>
            j.category?.label?.toLowerCase().includes(filter.toLowerCase())
          )

      // Apply search filter on static jobs (live jobs already filtered by Adzuna)
      const searched = query
        ? filtered.filter(j =>
            j.title.toLowerCase().includes(query.toLowerCase()) ||
            j.company?.display_name?.toLowerCase().includes(query.toLowerCase()) ||
            j.description?.toLowerCase().includes(query.toLowerCase())
          )
        : filtered

      setJobs(searched)
    } catch (err) {
      setError(err.message)
      // Fallback to static jobs even on total failure
      setJobs(BD_STATIC_JOBS)
    } finally {
      setLoading(false)
    }
  }, [query, filter])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  return { jobs, loading, error, refetch: fetchJobs }
}
