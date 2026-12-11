const REPO_URL = 'https://github.com/c88v42zzzm-creator/ai-use-case-tracker'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 py-4 text-center text-sm text-gray-500">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-gray-900"
      >
        View on GitHub
      </a>
    </footer>
  )
}
