import { Calendar } from '@/components/Calendar'

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Meal Calendar 📅
        </h1>
        <div className="bg-white rounded-xl shadow-sm">
          <Calendar />
        </div>
      </div>
    </main>
  )
}
