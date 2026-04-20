import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: AsyncStorage, // saves session to phone storage
      autoRefreshToken: true,// keeps refreshing silently in background
      persistSession: true, //survives app restarts
      detectSessionInUrl: false, // not needed for native apps
    },
  })

  /*
These four lines inside auth are what give you persistent login. 
persistSession: true means the session is written to the phone's storage. 
autoRefreshToken: true means Supabase silently renews it in the background — 
the user never gets kicked out unless they log out themselves.


  */