import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../Context/AuthContext';

export default function PhoneScreen() {
  const { sendOtp, loading } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = useState('');

  const handleSend = async () => {
    if (phone.length < 10) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit number.');
      return;
    }
    const fullPhone = `+91${phone}`;
    const { error } = await sendOtp(fullPhone);
    if (error) Alert.alert('Error', error);
    else router.push({ pathname: '/(auth)/otp', params: { phone: fullPhone } });
  };

  return (
    <View className="flex-1 bg-[#0a0a0a] px-7 pt-14 pb-9">

      {/* Step indicator */}
      <Text className="text-[#555] text-[11px] tracking-widest uppercase mb-8">
        Step 1 of 2
      </Text>

      {/* Heading */}
      <Text className="text-[#f5f0e8] text-[34px] leading-tight mb-3"
        style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>
        Enter your{'\n'}phone number
      </Text>
      <Text className="text-[#555] text-[13px] leading-relaxed mb-10">
        We'll send a one-time code to verify your identity.
      </Text>

      {/* Input */}
      <Text className="text-[#444] text-[11px] tracking-widest uppercase mb-2">
        Mobile number
      </Text>
      <View className="flex-row items-center bg-[#141414] border border-[#2a2a2a] rounded-xl px-4 h-[52px] mb-3">
        <Text className="text-[#888] text-[15px] mr-3 pr-3 border-r border-[#2a2a2a]">
          +91
        </Text>
        <TextInput
          className="flex-1 text-[#f5f0e8] text-[15px]"
          placeholder="XXXXX XXXXX"
          placeholderTextColor="#333"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
        />
      </View>
      <Text className="text-[#3a3a3a] text-[12px] mb-10">
        Standard SMS rates may apply.
      </Text>

      {/* Spacer */}
      <View className="flex-1" />

      {/* CTA */}
      <TouchableOpacity
        onPress={handleSend}
        disabled={loading || phone.length < 10}
        className="w-full h-[52px] bg-[#c9a96e] rounded-xl items-center justify-center"
        style={{ opacity: phone.length < 10 ? 0.4 : 1 }}
      >
        {loading
          ? <ActivityIndicator color="#0a0a0a" />
          : <Text className="text-[#0a0a0a] text-[14px] font-medium tracking-wider">Send OTP</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity className="w-full h-[44px] items-center justify-center mt-3">
        <Text className="text-[#444] text-[13px]">Continue as guest</Text>
      </TouchableOpacity>

    </View>
  );
}