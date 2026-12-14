import axios from "axios"

// ---- Jooble (India) ----
let cachedJoobleJobs = []
let lastJoobleFetchTime = 0
const JOOBLE_CACHE_DURATION = 6 * 60 * 60 * 1000 // 6 hours

// Excludes senior, leadership, or high-experience roles (3+ years)
const EXCLUDE_SENIOR_REGEX =
  /\b(senior|sr\.?|lead|principal|staff|architect|manager|head|vp|director|iii|iv|[3-9]\+?\s*(?:to\s*\d+\s*)?yrs?|[3-9]\+?\s*(?:to\s*\d+\s*)?years?)\b/i

function isJuniorOrFresherJob(job, description = "") {
  const titleAndType = `${job.title || ""} ${job.type || ""}`
  const fullText = `${titleAndType} ${description}`

  // Drop roles explicitly marked Senior/Lead or requiring 3+ years of experience
  if (EXCLUDE_SENIOR_REGEX.test(fullText)) return false

  return true
}

async function fetchJoobleIndiaJobs() {
  const key = process.env.JOOBLE_API_KEY
  if (!key) return cachedJoobleJobs
  if (Date.now() - lastJoobleFetchTime < JOOBLE_CACHE_DURATION) return cachedJoobleJobs

  try {
    // Broad keyword returns more results; local filter removes senior roles
    const { data } = await axios.post(
      `https://jooble.org/api/${key}`,
      { keywords: "software developer", location: "India", page: "1" },
      { timeout: 8000 }
    )

    cachedJoobleJobs = (data.jobs || [])
      .map((job) => ({
        _id: `jooble-${job.id}`,
        title: String(job.title || "Software Position").replace(/<[^>]+>/g, ""),
        company: job.company || "Unknown Company",
        location: job.location || "India",
        type: job.type || "Full Time",
        applyLink: job.link || "#",
        source: "Jooble",
        _snippet: String(job.snippet || "").replace(/<[^>]+>/g, "")
      }))
      .filter((job) => isJuniorOrFresherJob(job, job._snippet))
      .slice(0, 20)
      .map(({ _snippet, ...cleanJob }) => cleanJob)
  } catch (err) {
    console.error("Jooble fetch error:", err.message)
  } finally {
    lastJoobleFetchTime = Date.now()
  }
  return cachedJoobleJobs
}

export const getJobs = async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
  res.setHeader("Pragma", "no-cache")
  res.setHeader("Expires", "0")

  const joobleJobs = await fetchJoobleIndiaJobs()

  try {
    const [arbeitnowRes, jobicyRes] = await Promise.all([
      axios
        .get("https://www.arbeitnow.com/api/job-board-api", { timeout: 8000 })
        .catch(() => ({ data: { data: [] } })),

      axios
        .get("https://jobicy.com/api/v2/remote-jobs?count=30&geo=any", { timeout: 8000 })
        .catch(() => ({ data: { jobs: [] } }))
    ])

    // Filter BEFORE slicing so junior roles deeper in the list aren't lost
    const arbeitnowJobs = (arbeitnowRes.data?.data || [])
      .map((job) => ({
        _id: job.slug || String(Math.random()),
        title: job.title,
        company: job.company_name,
        location: job.location || "Remote",
        type: job.job_types?.[0] || "Full-time",
        applyLink: job.url,
        source: "Arbeitnow",
        _desc: String(job.description || "").replace(/<[^>]+>/g, "")
      }))
      .filter((job) => isJuniorOrFresherJob(job, job._desc))
      .slice(0, 15)
      .map(({ _desc, ...cleanJob }) => cleanJob)

    const jobicyJobs = (jobicyRes.data?.jobs || [])
      .map((job) => ({
        _id: job.id?.toString() || String(Math.random()),
        title: job.jobTitle,
        company: job.companyName,
        location: job.jobGeo || "Remote",
        type: job.jobType?.[0] || "Full-time",
        applyLink: job.url,
        source: "Jobicy",
        _desc: `${job.jobLevel || ""} ${job.jobExcerpt || ""}`
      }))
      .filter((job) => isJuniorOrFresherJob(job, job._desc))
      .slice(0, 15)
      .map(({ _desc, ...cleanJob }) => cleanJob)

    const combined = [...joobleJobs, ...arbeitnowJobs, ...jobicyJobs]

    res.status(200).json(combined)
  } catch (error) {
    console.error("Job fetching error:", error.message)
    res.status(500).json({ success: false, message: "Error fetching jobs", error: error.message })
  }
}