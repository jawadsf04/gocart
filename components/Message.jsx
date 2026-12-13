import Link from 'next/link'

// A centered message for empty pages and errors
const Message = ({ title, text, linkText, href }) => (
    <div className="min-h-[70vh] mx-6 flex flex-col items-center justify-center text-center text-slate-400">
        <h1 className="text-2xl sm:text-4xl font-semibold">{title}</h1>
        {text && <p className="mt-3 max-w-md">{text}</p>}
        {linkText && <Link href={href} className="bg-slate-700 hover:bg-slate-800 transition text-white text-sm mt-8 py-2.5 px-8 rounded-full">{linkText}</Link>}
    </div>
)

export default Message
