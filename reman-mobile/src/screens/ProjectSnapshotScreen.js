import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-react-native';
import { theme } from '../theme';

export default function ProjectSnapshotScreen() {
    return (
        <ScrollView style={styles.container}>
            <Text style={styles.pageTitle}>Project Snapshot</Text>
            <Text style={styles.pageSub}>Elmwood Custom Home</Text>

            <View style={styles.card}>
                <View style={styles.row}>
                    <Text style={styles.label}>Client</Text>
                    <Text style={styles.value}>Thompson family</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.row}>
                    <Text style={styles.label}>Address</Text>
                    <Text style={styles.value}>142 Elmwood Dr</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.row}>
                    <Text style={styles.label}>Current Phase</Text>
                    <View style={styles.badge}><Text style={styles.badgeText}>Framing</Text></View>
                </View>
            </View>

            <Text style={[styles.label, { marginTop: 16, marginBottom: 8 }]}>Upcoming Milestones</Text>
            <View style={styles.card}>
                <View style={styles.row}>
                    <Text style={styles.value}>Framing Inspection</Text>
                    <Text style={styles.label}>Tomorrow</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.row}>
                    <Text style={styles.value}>Roofing Start</Text>
                    <Text style={styles.label}>Aug 18</Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
        padding: theme.spacing.lg,
    },
    pageTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    pageSub: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.lg,
    },
    card: {
        backgroundColor: theme.colors.backgroundPrimary,
        borderRadius: theme.borderRadius.lg,
        padding: theme.spacing.lg,
        borderWidth: 1,
        borderColor: theme.colors.borderPrimary,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: theme.spacing.xs,
    },
    label: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    value: {
        fontSize: 15,
        fontWeight: '500',
        color: theme.colors.textPrimary,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.borderTertiary,
        marginVertical: theme.spacing.sm,
    },
    badge: {
        backgroundColor: theme.colors.teal50,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: 4,
        borderRadius: theme.borderRadius.full,
    },
    badgeText: {
        color: theme.colors.teal800,
        fontWeight: '600',
        fontSize: 13,
    }
});
