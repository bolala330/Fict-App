import React from 'react';
import ReportListScreen from '../common/ReportListScreen';

export default function PRLReports({ navigation, route }) {
  // PRL views ALL reports to add feedback
  return <ReportListScreen navigation={navigation} route={{ params: { role: 'PRL' } }} />;
}