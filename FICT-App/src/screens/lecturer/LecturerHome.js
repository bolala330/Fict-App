import React from 'react';
import ReportListScreen from '../common/ReportListScreen';

export default function LecturerHome({ navigation }) {
  // Use the shared component but pass Lecturer specific props
  return <ReportListScreen navigation={navigation} route={{ params: { role: 'Lecturer', title: 'My Reports' } }} />;
}