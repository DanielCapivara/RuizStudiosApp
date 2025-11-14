// src/screens/ClassBookingScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import Svg, { Path } from 'react-native-svg';

const BackIcon = (props: any) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

type Props = StackScreenProps<RootStackParamList, 'ClassBooking'>;

export default function ClassBookingScreen({ route, navigation }: Props) {
  const { professionalId } = route.params;
  const [professional, setProfessional] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = firestore()
      .collection('professionals')
      .doc(professionalId)
      .onSnapshot(doc => {
        if (doc.exists) {
          setProfessional(doc.data());
        }
        setLoading(false);
      });
    return () => unsub();
  }, [professionalId]);

  const getDaysInMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = date.toISOString().split('T')[0];
      days.push({ date, dateStr, day: i, isToday: i === today.getDate() });
    }
    return days;
  };

  const selectDate = async (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedTime('');

    const profSnap = await firestore().collection('professionals').doc(professionalId).get();
    const avail = profSnap.data()?.availableDays?.[dateStr] || [];

    const clientSnap = await firestore()
      .collection('clients')
      .doc(auth().currentUser?.uid)
      .collection('appointments')
      .where('date', '==', dateStr)
      .where('professionalId', '==', professionalId)
      .get();

    const bookedTimes = clientSnap.docs.map(d => d.data().time);
    const freeTimes = avail.filter((time: string) => !bookedTimes.includes(time));
    setAvailableTimes(freeTimes);
  };

  const confirmBooking = async () => {
    if (!selectedTime) {
      Alert.alert('Erro', 'Selecione um horário');
      return;
    }

    const user = auth().currentUser;
    if (!user) return;

    const appointmentId = `${professionalId}_${selectedDate}_${selectedTime.replace(':', '')}`;

    try {
      await firestore()
        .collection('clients')
        .doc(user.uid)
        .collection('appointments')
        .doc(appointmentId)
        .set({
          professionalId,
          professionalName: professional.primeiroNome,
          date: selectedDate,
          time: selectedTime,
          type: 'aula_pilates',
          status: 'Confirmado',
          color: '#27ae60',
          title: 'Aula de Pilates'
        });

      Alert.alert('Sucesso', 'Aula agendada com sucesso!', [
        { text: 'OK', onPress: () => navigation.navigate('HomeScreen') }
      ]);
    } catch (error: any) {
      if (error.code === 'firestore/already-exists') {
        Alert.alert('Aviso', 'Este horário já foi agendado.');
      } else {
        Alert.alert('Erro', 'Falha ao agendar');
      }
    }
  };

  if (loading || !professional) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#27ae60" />
      </View>
    );
  }

  const days = getDaysInMonth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackIcon />
        </TouchableOpacity>
        <Text style={styles.title}>Agendar Aula de Pilates</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scroll}>
        <Text style={styles.profLabel}>Com: {professional.primeiroNome}</Text>

        <View style={styles.calendar}>
          <Text style={styles.month}>November 2025</Text>
          <View style={styles.weekdays}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <Text key={d} style={styles.weekday}>{d}</Text>
            ))}
          </View>
          <View style={styles.daysGrid}>
            {days.map(({ dateStr, day, isToday }) => (
              <TouchableOpacity
                key={dateStr}
                style={[
                  styles.day,
                  selectedDate === dateStr && styles.selectedDay,
                  isToday && styles.today
                ]}
                onPress={() => selectDate(dateStr)}
              >
                <Text style={[
                  styles.dayText,
                  selectedDate === dateStr && styles.selectedDayText,
                  isToday && styles.todayText
                ]}>
                  {day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {selectedDate && (
          <View style={styles.timesContainer}>
            <Text style={styles.timeTitle}>Horários disponíveis</Text>
            <View style={styles.timesGrid}>
              {availableTimes.length > 0 ? (
                availableTimes.map(time => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeSlot,
                      selectedTime === time && styles.selectedTime
                    ]}
                    onPress={() => setSelectedTime(time)}
                  >
                    <Text style={[
                      styles.timeText,
                      selectedTime === time && styles.selectedTimeText
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.noSlots}>Nenhum horário disponível</Text>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.confirmButton, !selectedTime && styles.disabledButton]}
          onPress={confirmBooking}
          disabled={!selectedTime}
        >
          <Text style={styles.confirmText}>Confirmar Agendamento</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#E2E8F0' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1A202C' },
  scroll: { flex: 1, padding: 20 },
  profLabel: { fontSize: 16, color: '#4A5568', marginBottom: 20 },
  calendar: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 20 },
  month: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 12, color: '#1A202C' },
  weekdays: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  weekday: { fontSize: 12, color: '#718096', width: 40, textAlign: 'center' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', margin: 2, borderRadius: 20 },
  selectedDay: { backgroundColor: '#27ae60' },
  today: { borderWidth: 2, borderColor: '#27ae60' },
  dayText: { fontSize: 14, color: '#1A202C' },
  selectedDayText: { color: '#FFF' },
  todayText: { fontWeight: 'bold' },
  timesContainer: { backgroundColor: '#FFF', borderRadius: 16, padding: 16 },
  timeTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#1A202C' },
  timesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  timeSlot: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: '#E6FFEE' },
  selectedTime: { backgroundColor: '#27ae60' },
  timeText: { fontSize: 14, color: '#1A202C' },
  selectedTimeText: { color: '#FFF' },
  noSlots: { fontSize: 14, color: '#A0AEC0', textAlign: 'center', padding: 20 },
  footer: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#E2E8F0' },
  confirmButton: { backgroundColor: '#27ae60', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  disabledButton: { backgroundColor: '#A0AEC0' },
  confirmText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});