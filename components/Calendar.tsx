'use client'

import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { MealModal } from '@/components/MealModal'

type Meal = {
  id: number
  date: string
  type: 'breakfast' | 'lunch' | 'dinner'
  content: string
  image_url?: string
}

export function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [meals, setMeals] = useState<Meal[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  useEffect(() => {
    fetchMeals()
  }, [currentDate])

  const fetchMeals = async () => {
    const start = format(monthStart, 'yyyy-MM-dd')
    const end = format(monthEnd, 'yyyy-MM-dd')
    
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .gte('date', start)
      .lte('date', end)

    if (error) {
      console.error('Error fetching meals:', error)
    } else {
      setMeals(data || [])
    }
  }

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1))

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    setIsModalOpen(true)
  }

  const getMealsForDate = (date: Date) => {
    return meals.filter(meal => isSameDay(new Date(meal.date), date))
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center font-semibold text-gray-500 py-2">
            {day}
          </div>
        ))}
        
        {days.map(day => {
          const dayMeals = getMealsForDate(day)
          return (
            <div
              key={day.toString()}
              onClick={() => handleDateClick(day)}
              className={`min-h-[120px] border rounded-lg p-2 cursor-pointer transition-colors hover:border-blue-500 hover:shadow-sm bg-white
                ${!isSameMonth(day, currentDate) ? 'bg-gray-50' : ''}
                ${isSameDay(day, new Date()) ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200'}
              `}
            >
              <div className="text-right mb-2">
                <span className={`text-sm ${isSameDay(day, new Date()) ? 'font-bold text-blue-600' : 'text-gray-700'}`}>
                  {format(day, 'd')}
                </span>
              </div>
              <div className="space-y-1">
                {dayMeals.map(meal => (
                  <div key={meal.id} className="text-xs p-1 rounded bg-blue-50 text-blue-700 truncate">
                    {meal.type === 'breakfast' && '🍳'}
                    {meal.type === 'lunch' && '🍱'}
                    {meal.type === 'dinner' && '🍽️'}
                    <span className="ml-1">{meal.content}</span>
                  </div>
                ))}
                {dayMeals.length === 0 && (
                  <div className="h-full flex items-center justify-center text-gray-300">
                    <Plus className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {isModalOpen && selectedDate && (
        <MealModal
          date={selectedDate}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={fetchMeals}
          initialMeals={getMealsForDate(selectedDate)}
        />
      )}
    </div>
  )
}
