import React from 'react';
import ReportListScreen from '../common/ReportListScreen';

export default function PLReports({ navigation, route }) {
  // PL views ALL reports (Read-Only)
  return <ReportListScreen navigation={navigation} route={{ params: { role: 'PL' } }} />;
}