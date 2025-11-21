'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { X, Save, Trash2 } from 'lucide-react'
import { saveMeals, type Meal } from '@/app/actions'

type Props = {
  date: Date
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  initialMeals: Meal[]
}

export function MealModal({ date, isOpen, onClose, onSave, initialMeals }: Props) {
  const [meals, setMeals] = useState<{ [key in 'breakfast' | 'lunch' | 'dinner']: string }>({
    breakfast: '',
    lunch: '',
    dinner: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const newMeals = { breakfast: '', lunch: '', dinner: '' }
    initialMeals.forEach(meal => {
      if (meal.type in newMeals) {
        newMeals[meal.type] = meal.content
      }
    })
    setMeals(newMeals)
  }, [initialMeals])

  if (!isOpen) return null

  const handleSave = async () => {
    setLoading(true)
    const dateStr = format(date, 'yyyy-MM-dd')
    
    try {
      const mealsToSave = Object.entries(meals).map(([type, content]) => ({
        type: type as 'breakfast' | 'lunch' | 'dinner',
        content
      }))

      const result = await saveMeals(dateStr, mealsToSave)
      
      if (result.success) {
        onSave()
        onClose()
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      console.error('Error saving meals:', error)
      alert('保存に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const getLabel = (type: string) => {
    switch (type) {
      case 'breakfast': return '朝食'
      case 'lunch': return '昼食'
      case 'dinner': return '夕食'
      default: return type
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">
            {format(date, 'yyyy年M月d日', { locale: ja })} の食事
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {(['breakfast', 'lunch', 'dinner'] as const).map((type) => (
            <div key={type} className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 capitalize flex items-center gap-2">
                {type === 'breakfast' && '🍳'}
                {type === 'lunch' && '🍱'}
                {type === 'dinner' && '🍽️'}
                {getLabel(type)}
              </label>
              <textarea
                value={meals[type]}
                onChange={(e) => setMeals({ ...meals, [type]: e.target.value })}
                placeholder={`${getLabel(type)}は何でしたか？`}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-20 text-sm"
              />
            </div>
          ))}
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? '保存中...' : (
              <>
                <Save className="w-4 h-4" />
                保存
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
