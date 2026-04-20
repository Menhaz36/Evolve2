import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../Context/AuthContext';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { verifyOtp, sendOtp, loading } = useAuth();
  const router = useRouter();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<TextInput[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (val: string, idx: number) => {
    if (!/^\d*$/.test(val)) return;         // digits only
    const next = [...otp];
    next[idx] = val.slice(-1);              // take last char (handles paste)
    setOtp(next);
    if (val && idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
  };

  const handleBackspace = (val: string, idx: number) => {
    if (!val && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      Alert.alert('Incomplete', 'Please enter all 6 digits.');
      return;
    }
    const { error } = await verifyOtp(phone, code);
    if (error) Alert.alert('Invalid OTP', error);
    // on success → _layout.tsx guard redirects to (main) automatically
  };

  const handleResend = async () => {
    const { error } = await sendOtp(phone);
    if (!error) {
      setCountdown(60);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    }
  };

  return (
    <View className="flex-1 bg-[#0a0a0a] px-7 pt-14 pb-9">

      {/* Back + step */}
      <View className="flex-row items-center gap-3 mb-8">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-7 h-7 border border-[#222] rounded-lg items-center justify-center"
        >
          <Text className="text-[#555] text-[12px]">‹</Text>
        </TouchableOpacity>
        <Text className="text-[#444] text-[11px] tracking-widest uppercase">Step 2 of 2</Text>
      </View>

      {/* Heading */}
      <Text className="text-[#f5f0e8] text-[34px] leading-tight mb-3"
        style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>
        Verify your{'\n'}number
      </Text>
      <Text className="text-[#555] text-[13px] leading-relaxed mb-10">
        6-digit code sent to{' '}
        <Text className="text-[#888]">{phone}</Text>
      </Text>

      {/* OTP boxes */}
      <Text className="text-[#444] text-[11px] tracking-widest uppercase mb-3">
        Enter OTP
      </Text>
      <View className="flex-row gap-[10px] mb-4">
        {otp.map((digit, idx) => (
          <TextInput
            key={idx}
            ref={el => { if (el) inputRefs.current[idx] = el; }}
            className="flex-1 h-[56px] bg-[#141414] rounded-xl text-center text-[20px]"
            style={{
              borderWidth: 1,
              borderColor: digit ? '#c9a96e' : otp.slice(0, idx).every(Boolean) && !digit ? '#c9a96e' : '#2a2a2a',
              color: '#c9a96e',
              fontFamily: 'DMSerifDisplay_400Regular',
            }}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={val => handleChange(val, idx)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === 'Backspace') handleBackspace(digit, idx);
            }}
          />
        ))}
      </View>

      {/* Resend row */}
      <View className="flex-row items-center justify-between mb-10">
        <Text className="text-[#3a3a3a] text-[12px]">Didn't receive it?</Text>
        {countdown > 0
          ? <Text className="text-[#c9a96e] text-[12px]">Resend in 0:{String(countdown).padStart(2, '0')}</Text>
          : <TouchableOpacity onPress={handleResend}>
              <Text className="text-[#c9a96e] text-[12px]">Resend OTP</Text>
            </TouchableOpacity>
        }
      </View>

      <View className="flex-1" />

      {/* CTA */}
      <TouchableOpacity
        onPress={handleVerify}
        disabled={loading || otp.some(d => !d)}
        className="w-full h-[52px] bg-[#c9a96e] rounded-xl items-center justify-center"
        style={{ opacity: otp.some(d => !d) ? 0.4 : 1 }}
      >
        {loading
          ? <ActivityIndicator color="#0a0a0a" />
          : <Text className="text-[#0a0a0a] text-[14px] font-medium tracking-wider">Verify &amp; Continue</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity className="w-full h-[44px] items-center justify-center mt-3"
        onPress={() => router.back()}>
        <Text className="text-[#444] text-[13px]">Wrong number?</Text>
      </TouchableOpacity>

    </View>
  );
}