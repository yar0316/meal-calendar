'use server'

import { supabase } from '@/lib/supabase'
import { revalidatePath } from 'next/cache'

export type Meal = {
  id: number
  date: string
  type: 'breakfast' | 'lunch' | 'dinner'
  content: string
  image_url?: string
}

export async function getMeals(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .gte('date', startDate)
    .lte('date', endDate)

  if (error) {
    console.error('Error fetching meals:', error)
    throw new Error('Failed to fetch meals')
  }

  return data as Meal[]
}

export async function saveMeals(date: string, meals: { type: 'breakfast' | 'lunch' | 'dinner', content: string }[]) {
  try {
    const updates = meals.map(async ({ type, content }) => {
      if (!content.trim()) {
        // Delete if empty
        await supabase
          .from('meals')
          .delete()
          .eq('date', date)
          .eq('type', type)
        return
      }

      // Check if exists
      const { data: existing } = await supabase
        .from('meals')
        .select('id')
        .eq('date', date)
        .eq('type', type)
        .single()

      if (existing) {
        await supabase
          .from('meals')
          .update({ content })
          .eq('id', existing.id)
      } else {
        await supabase
          .from('meals')
          .insert({ date, type, content })
      }
    })

    await Promise.all(updates)
    revalidatePath('/') // Update the cache for the home page
    return { success: true }
  } catch (error) {
    console.error('Error saving meals:', error)
    return { success: false, error }
  }
}
