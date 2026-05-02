import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-react-native';
import { theme } from '../theme';
import { Camera, MapPin, CloudRain, Save } from 'lucide-react-native';

export default function DailyLogsScreen() {
    return (
        <ScrollView style={styles.container}>
            <Text style={styles.pageTitle}>New Daily Log</Text>
            <Text style={styles.pageSub}>Elmwood Custom Home</Text>

            <View style={styles.card}>
                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Weather Conditions</Text>
                    <View style={styles.weatherBox}>
                        <CloudRain size={24} color={theme.colors.blue400} />
                        <Text style={styles.weatherText}>Light Rain · 62°F</Text>
                    </View>
                </View>

                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Log Notes</Text>
                    <TextInput
                        style={styles.textArea}
                        placeholder="What happened on site today?"
                        multiline={true}
                        numberOfLines={4}
                        textAlignVertical="top"
                    />
                </View>

                <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Photos</Text>
                    <TouchableOpacity style={styles.photoUpload}>
                        <Camera size={24} color={theme.colors.brand} />
                        <Text style={styles.uploadText}>Snap or upload photos</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.primaryBtn}>
                    <Save size={18} color="#fff" />
                    <Text style={styles.btnText}>Submit Log</Text>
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
    fieldGroup: {
        marginBottom: theme.spacing.lg,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.sm,
    },
    weatherBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        backgroundColor: theme.colors.blue50,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
    },
    weatherText: {
        fontSize: 15,
        fontWeight: '500',
        color: theme.colors.blue800,
    },
    textArea: {
        borderWidth: 1,
        borderColor: theme.colors.borderPrimary,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.md,
        fontSize: 15,
        minHeight: 120,
        backgroundColor: theme.colors.backgroundPrimary,
    },
    photoUpload: {
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: theme.colors.borderPrimary,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.backgroundSecondary,
    },
    uploadText: {
        marginTop: theme.spacing.sm,
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.brand,
    },
    primaryBtn: {
        backgroundColor: theme.colors.brand,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        gap: theme.spacing.sm,
        marginTop: theme.spacing.md,
    },
    btnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    }
});
