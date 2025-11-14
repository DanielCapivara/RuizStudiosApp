// src/screens/AppointmentDetailsScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  AppointmentDetails: {
    id: string;
    title: string;
    professional: string;
    date: string;
    time: string;
    status: string;
  };
  Schedule: { appointmentToEdit?: any };
};

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'AppointmentDetails'>;
};

const AppointmentDetailsScreen: React.FC<Props> = ({ navigation }) => {
  const route = useRoute<RouteProp<RootStackParamList, 'AppointmentDetails'>>();
  const { title, professional, date, time, status, id } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.professional}>{professional}</Text>
      <Text style={styles.date}>Data: {date}</Text>
      <Text style={styles.time}>Horário: {time}</Text>
      <Text style={[styles.status, { color: status === 'Confirmado' ? '#10B981' : '#F59E0B' }]}>
        Status: {status}
      </Text>

      <TouchableOpacity
        style={styles.reagendarButton}
        onPress={() =>
          navigation.navigate('Schedule', {
            appointmentToEdit: { id, title, professional, date, time },
          })
        }
      >
        <Text style={styles.reagendarText}>Reagendar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelarButton}>
        <Text style={styles.cancelarText}>Cancelar Consulta</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F7FAFC' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A202C', marginBottom: 10 },
  professional: { fontSize: 18, color: '#4A5568', marginBottom: 10 },
  date: { fontSize: 16, color: '#718096', marginBottom: 5 },
  time: { fontSize: 16, color: '#718096', marginBottom: 20 },
  status: { fontSize: 16, fontWeight: '600', marginBottom: 30 },
  reagendarButton: {
    backgroundColor: '#667EEA',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  reagendarText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  cancelarButton: {
    backgroundColor: '#EF4444',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelarText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});

export default AppointmentDetailsScreen;