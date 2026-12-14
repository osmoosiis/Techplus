import axios from "axios"

// ---- Jooble (India) ----
let cachedJoobleJobs = []
let lastJoobleFetchTime = 0
const JOOBLE_CACHE_DURATION = 6 * 60 * 60 * 1000 // 6 hours

// ---- Jobvetta (India) ----
let cachedJobvettaJobs = []
let lastJobvettaFetchTime = 0
const JOBVETTA_CACHE_DURATION = 6 * 60 * 60 * 1000 // 6 hours
// 3 queries x 4 refreshes/day = 12 calls, well under the 50/day limit
const JOBVETTA_QUERIES = ["fresher software developer", "software engineer intern", "graduate trainee"]

// Safety net: Jobvetta sometimes returns non-India jobs
const INDIA_REGEX =
  /india|bangalore|bengaluru|hyderabad|pune|mumbai|delhi|gurgaon|gurugram|noida|chennai|kolkata|ahmedabad|chandigarh|ludhiana|jaipur|kochi|indore|remote/i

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

async function fetchJobvettaJobs() {
  const key = process.env.JOBVETTA_API_KEY
  if (!key) return cachedJobvettaJobs
  if (Date.now() - lastJobvettaFetchTime < JOBVETTA_CACHE_DURATION) return cachedJobvettaJobs

  try {
    const responses = await Promise.all(
      JOBVETTA_QUERIES.map((q) =>
        axios
          .get("https://api.jobvetta.com/v1/jobs", {
            params: { q, location: "India", days: 14, limit: 10 },
            headers: { Authorization: `Bearer ${key}`, "X-API-Key": key },
            timeout: 8000
          })
          .then((r) => r.data?.jobs || [])
          .catch((err) => {
            console.error("Jobvetta query error:", err.response?.status || err.message)
            return []
          })
      )
    )

    const seen = new Set()
    cachedJobvettaJobs = responses
      .flat()
      .filter((job) => job.job_id && !seen.has(job.job_id) && seen.add(job.job_id))
      .map((job) => ({
        _id: `jobvetta-${job.job_id}`,
        title: job.title || "Software Position",
        company: job.company || "Unknown Company",
        location: job.location || "India",
        type: job.employment_type || "Full Time",
        applyLink: job.apply_url || job.url || "#",
        source: "Jobvetta"
      }))
      .filter((job) => INDIA_REGEX.test(job.location))
      .filter((job) => isJuniorOrFresherJob(job))
      .slice(0, 20)
  } catch (err) {
    console.error("Jobvetta fetch error:", err.message)
  } finally {
    // set even on failure so errors don't burn the daily quota
    lastJobvettaFetchTime = Date.now()
  }
  return cachedJobvettaJobs
}

export const getJobs = async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
  res.setHeader("Pragma", "no-cache")
  res.setHeader("Expires", "0")

  const [joobleJobs, jobvettaJobs] = await Promise.all([
    fetchJoobleIndiaJobs(),
    fetchJobvettaJobs()
  ])

  try {
    const jobicyRes = await axios
      .get("https://jobicy.com/api/v2/remote-jobs?count=30&geo=any", { timeout: 8000 })
      .catch(() => ({ data: { jobs: [] } }))

    // Filter BEFORE slicing so junior roles deeper in the list aren't lost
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

    const combined = [...joobleJobs, ...jobvettaJobs, ...jobicyJobs]

    console.log("Jobs fetched:", {
      jooble: joobleJobs.length,
      jobvetta: jobvettaJobs.length,
      jobicy: jobicyJobs.length
    })

    res.status(200).json(combined)
  } catch (error) {
    console.error("Job fetching error:", error.message)
    res.status(500).json({ success: false, message: "Error fetching jobs", error: error.message })
  }
}