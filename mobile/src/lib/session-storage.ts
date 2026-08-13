import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Where the Supabase session lives on device.
 *
 * AsyncStorage rather than expo-secure-store: SecureStore caps a value at
 * ~2048 bytes and a Supabase session (access token + refresh token + user
 * object) routinely exceeds that, so it would need a chunking adapter. The
 * store lives in the app sandbox behind the device passcode and iOS data
 * protection, which is the right trade for a TestFlight beta.
 *
 * This indirection exists so that swapping in a chunked SecureStore adapter
 * later is a change to this file only.
 */
export const sessionStorage = AsyncStorage;
