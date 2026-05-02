import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-react-native';
import { theme } from '../theme';
import { CheckCircle2, ChevronRight, Camera, ClipboardList } from 'lucide-react-native';

export default function HomeScreen({ navigation }) {
    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.greeting}>Good morning, Marco</Text>
                <Text style={styles.subGreeting}>Site Foreman</Text>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>My Day (Today)</Text>
                    <View style={styles.badge}><Text style={styles.badgeText}>3 Tasks</Text></View>
                </View>

                <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('DailyLogs')}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={[styles.iconBox, { backgroundColor: theme.colors.coral50 }]}>
                                <Camera size={20} color={theme.colors.coral600} />
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Submit Daily Log</Text>
                                <Text style={styles.cardMeta}>Elmwood Custom Home</Text>
                            </View>
                        </View>
                        <ChevronRight size={20} color={theme.colors.textTertiary} />
                    </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.card}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={[styles.iconBox, { backgroundColor: theme.colors.teal50 }]}>
                                <CheckCircle2 size={20} color={theme.colors.teal600} />
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Inspect Elmwood framing</Text>
                                <Text style={styles.cardMeta}>Require photo proof</Text>
                            </View>
                        </View>
                        <ChevronRight size={20} color={theme.colors.textTertiary} />
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Active Projects</Text>
                </View>

                <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProjectSnapshot')}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <View>
                            <Text style={styles.cardTitle}>Elmwood Custom Home</Text>
                            <Text style={styles.cardMeta}>Phase: Framing</Text>
                        </View>
                        <View style={[styles.badge, styles.badgeActive]}>
                            <Text style={styles.badgeTextActive}>Active</Text>
                        </View>
                    </View>
                    <View style={styles.progressWrap}>
                        <View style={styles.progressBar}>
                            <View style={[styles.progressFill, { width: '72%', backgroundColor: theme.colors.teal400 }]} />
                        </View>
                        <Text style={styles.progressPct}>72%</Text>
                    </View>
                </TouchableOpacity>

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
    header: {
        marginBottom: theme.spacing.xl,
    },
    greeting: {
        fontSize: 24,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    subGreeting: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginTop: theme.spacing.xs,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    badge: {
        backgroundColor: theme.colors.borderSecondary,
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.borderRadius.full,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    badgeActive: {
        backgroundColor: theme.colors.teal50,
    },
    badgeTextActive: {
        color: theme.colors.teal800,
        fontSize: 12,
        fontWeight: '600',
    },
    card: {
        backgroundColor: theme.colors.backgroundPrimary,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.lg,
        marginBottom: theme.spacing.sm,
        borderWidth: 1,
        borderColor: theme.colors.borderPrimary,
        justifyContent: 'center',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: theme.borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    cardMeta: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    progressWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: theme.spacing.md,
        gap: theme.spacing.sm,
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: theme.colors.borderSecondary,
        borderRadius: 3,
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    progressPct: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    }
});
