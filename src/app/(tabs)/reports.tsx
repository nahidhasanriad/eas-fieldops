import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useReports } from '@/hooks/useReports';
import type { IncidentCategory, IncidentSeverity } from '@/types';
import { categoryLabel, formatDateTime, severityLabel } from '@/utils/helpers';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];
const CATEGORIES: IncidentCategory[] = ['safety', 'equipment', 'environment', 'security', 'other'];

type FormState = {
  title: string;
  description: string;
  severity: IncidentSeverity;
  category: IncidentCategory;
  location: string;
};

const INITIAL_FORM: FormState = {
  title: '',
  description: '',
  severity: 'medium',
  category: 'safety',
  location: '',
};

export default function ReportsScreen() {
  const { theme } = useAppTheme();
  const { reports, loading, error, submitting, refresh, addReport } = useReports();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => form.title.trim().length > 0 && form.description.trim().length > 0 && !submitting,
    [form, submitting],
  );

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    setFormError(null);
    setSuccessMessage(null);
    if (!form.title.trim()) {
      setFormError('Title is required.');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Description is required.');
      return;
    }
    try {
      await addReport({
        title: form.title.trim(),
        description: form.description.trim(),
        severity: form.severity,
        category: form.category,
        location: form.location.trim() || 'Unspecified location',
        reportedBy: 'Alex Morgan',
      });
      setForm(INITIAL_FORM);
      setShowForm(false);
      setSuccessMessage('Incident report submitted and saved locally.');
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to submit report.');
    }
  };

  return (
    <ScreenContainer refreshing={loading} onRefresh={refresh}>
      <SectionHeader
        title="Incident reports"
        subtitle="Log incidents and review previous submissions"
        action={
          <Pressable
            onPress={() => {
              setShowForm((v) => !v);
              setFormError(null);
              setSuccessMessage(null);
            }}
            style={[styles.newBtn, { backgroundColor: theme.colors.primarySoft }]}
            accessibilityRole="button"
            accessibilityLabel={showForm ? 'Close report form' : 'Create new report'}
          >
            <Ionicons name={showForm ? 'close' : 'add'} size={18} color={theme.colors.primary} />
            <Text style={[styles.newBtnText, { color: theme.colors.primary }]}>
              {showForm ? 'Close' : 'New report'}
            </Text>
          </Pressable>
        }
      />

      {error ? <ErrorState message={error} onRetry={refresh} /> : null}
      {successMessage ? (
        <View style={[styles.successBanner, { backgroundColor: theme.colors.successSoft, borderColor: theme.colors.border }]}>
          <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
          <Text style={[styles.successText, { color: theme.colors.text }]}>{successMessage}</Text>
        </View>
      ) : null}

      {showForm ? (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Card style={styles.formCard}>
            <Text style={[styles.formTitle, { color: theme.colors.text }]}>New incident report</Text>

            <FieldLabel label="Title *" />
            <TextInput
              value={form.title}
              onChangeText={(v) => update('title', v)}
              placeholder="Brief incident title"
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.inputBackground }]}
              accessibilityLabel="Incident title"
            />

            <FieldLabel label="Description *" />
            <TextInput
              value={form.description}
              onChangeText={(v) => update('description', v)}
              placeholder="What happened, where, and what action was taken?"
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.input, styles.textArea, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.inputBackground }]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              accessibilityLabel="Incident description"
            />

            <FieldLabel label="Location" />
            <TextInput
              value={form.location}
              onChangeText={(v) => update('location', v)}
              placeholder="Site or area (optional)"
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.inputBackground }]}
              accessibilityLabel="Incident location"
            />

            <FieldLabel label="Severity" />
            <View style={styles.chipRow}>
              {SEVERITIES.map((s) => (
                <SelectChip
                  key={s}
                  label={severityLabel(s)}
                  selected={form.severity === s}
                  onPress={() => update('severity', s)}
                />
              ))}
            </View>

            <FieldLabel label="Category" />
            <View style={styles.chipRow}>
              {CATEGORIES.map((c) => (
                <SelectChip
                  key={c}
                  label={categoryLabel(c)}
                  selected={form.category === c}
                  onPress={() => update('category', c)}
                />
              ))}
            </View>

            {formError ? <Text style={[styles.formError, { color: theme.colors.danger }]}>{formError}</Text> : null}

            <PrimaryButton
              label={submitting ? 'Submitting...' : 'Submit report'}
              onPress={() => void handleSubmit()}
              disabled={!canSubmit}
              loading={submitting}
              style={{ marginTop: 8 }}
            />
          </Card>
        </KeyboardAvoidingView>
      ) : null}

      <SectionHeader title="Submitted reports" subtitle={`${reports.length} report${reports.length === 1 ? '' : 's'}`} />

      {loading && reports.length === 0 ? (
        <LoadingState message="Loading reports..." />
      ) : reports.length === 0 ? (
        <Card>
          <EmptyState
            icon="document-text-outline"
            title="No incident reports"
            message="Reports you submit will appear here. Tap “New report” to log an incident."
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {reports.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

function FieldLabel({ label }: { label: string }) {
  const { theme } = useAppTheme();
  return <Text style={[styles.fieldLabel, { color: theme.colors.text }]}>{label}</Text>;
}

function SelectChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { theme } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: selected ? theme.colors.primary : theme.colors.textMuted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

function ReportCard({
  report,
}: {
  report: {
    id: string;
    title: string;
    description: string;
    severity: IncidentSeverity;
    category: IncidentCategory;
    location: string;
    createdAt: string;
    reportedBy: string;
  };
}) {
  const { theme } = useAppTheme();
  const severityColors: Record<IncidentSeverity, { fg: string; bg: string }> = {
    low: { fg: theme.colors.textMuted, bg: theme.colors.surfaceAlt },
    medium: { fg: theme.colors.warning, bg: theme.colors.warningSoft },
    high: { fg: theme.colors.danger, bg: theme.colors.dangerSoft },
    critical: { fg: theme.colors.critical, bg: theme.colors.criticalSoft },
  };
  const sev = severityColors[report.severity];

  return (
    <Card style={styles.reportCard}>
      <View style={styles.reportTop}>
        <View style={styles.reportTitleWrap}>
          <Text style={[styles.reportTitle, { color: theme.colors.text }]}>{report.title}</Text>
          <Text style={[styles.reportMeta, { color: theme.colors.textMuted }]}>
            {formatDateTime(report.createdAt)} · {report.location}
          </Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: sev.bg }]}>
          <Text style={[styles.severityText, { color: sev.fg }]}>{severityLabel(report.severity)}</Text>
        </View>
      </View>
      <Text style={[styles.reportDesc, { color: theme.colors.textMuted }]}>{report.description}</Text>
      <View style={styles.reportFooter}>
        <View style={[styles.categoryPill, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
          <Text style={[styles.categoryText, { color: theme.colors.textMuted }]}>{categoryLabel(report.category)}</Text>
        </View>
        <Text style={[styles.reporter, { color: theme.colors.textMuted }]}>By {report.reportedBy}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  newBtnText: { fontSize: 13, fontWeight: '700' },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  successText: { fontSize: 13, flex: 1, lineHeight: 18 },
  formCard: { marginBottom: 24 },
  formTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: { minHeight: 100, paddingTop: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  formError: { marginTop: 12, fontSize: 13, lineHeight: 18 },
  list: { gap: 12, paddingBottom: 8 },
  reportCard: { marginBottom: 0 },
  reportTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  reportTitleWrap: { flex: 1 },
  reportTitle: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  reportMeta: { fontSize: 12, marginTop: 4, lineHeight: 17 },
  severityBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, alignSelf: 'flex-start' },
  severityText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  reportDesc: { fontSize: 14, lineHeight: 20, marginTop: 10 },
  reportFooter: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  categoryText: { fontSize: 12, fontWeight: '500' },
  reporter: { fontSize: 12 },
});
