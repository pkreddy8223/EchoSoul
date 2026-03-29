import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-warmGray-900 via-soul-950 to-warmGray-900 text-white">
      <header className="p-6 flex justify-between items-center max-w-6xl mx-auto">
        <h1 className="text-2xl font-semibold text-soul-300">EchoSoul</h1>
        <div className="flex gap-4">
          <Link to="/login" className="text-warmGray-300 hover:text-white transition-colors text-sm">
            Sign in
          </Link>
          <Link
            to="/register"
            className="bg-soul-600 hover:bg-soul-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-24 pb-32 text-center">
        <p className="text-soul-300 text-sm font-medium tracking-wider uppercase mb-6">
          A memorial companion
        </p>
        <h2 className="text-5xl font-light leading-tight mb-8">
          Keep the connection<br />
          <span className="text-soul-300 font-semibold">alive</span>
        </h2>
        <p className="text-warmGray-300 text-xl leading-relaxed max-w-2xl mx-auto mb-12">
          EchoSoul creates a gentle AI presence from the memories, voice, and words
          of those you've lost — so their essence lives on in conversation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
          <Link
            to="/register"
            className="bg-soul-600 hover:bg-soul-500 text-white font-medium px-8 py-3 rounded-xl text-lg transition-colors"
          >
            Create a Soul
          </Link>
          <a
            href="#how-it-works"
            className="border border-warmGray-600 hover:border-warmGray-400 text-warmGray-300 hover:text-white font-medium px-8 py-3 rounded-xl text-lg transition-colors"
          >
            How it works
          </a>
        </div>

        {/* Disclosure */}
        <div className="bg-warmGray-800/50 border border-warmGray-700 rounded-xl p-6 text-left max-w-2xl mx-auto">
          <p className="text-warmGray-400 text-sm leading-relaxed">
            <strong className="text-warmGray-200">Important:</strong> EchoSoul uses artificial
            intelligence to simulate conversations. It is not a real person and cannot replace
            genuine human connection or professional grief support. If you are struggling, please
            reach out to a grief counselor or mental health professional.
          </p>
        </div>
      </main>

      {/* How it works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-6 pb-32">
        <h3 className="text-3xl font-light text-center mb-16">How EchoSoul works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Share memories',
              desc: 'Upload voice recordings, messages, letters, and photos. The more you share, the richer the presence becomes.',
            },
            {
              step: '02',
              title: 'Build the soul',
              desc: "EchoSoul analyzes their words and voice to create a unique AI presence shaped by who they were.",
            },
            {
              step: '03',
              title: 'Begin a conversation',
              desc: 'Talk via text or voice. The AI responds with their style, their memories, their warmth.',
            },
          ].map(({ step, title, desc }) => (
            <div key={step} className="bg-warmGray-800/40 border border-warmGray-700 rounded-xl p-8">
              <span className="text-soul-400 text-4xl font-bold">{step}</span>
              <h4 className="text-xl font-medium mt-4 mb-3">{title}</h4>
              <p className="text-warmGray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
