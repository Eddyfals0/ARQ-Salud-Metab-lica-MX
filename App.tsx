import { useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  Dimensions,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { courses } from './src/data/courses';
import { weeklyChallenges } from './src/data/challenges';
import { zones } from './src/data/mockZones';
import { calculateIARM, iarmExplanation } from './src/utils/iarm';
import { recommendationsByRisk } from './src/utils/recommendations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type TabKey = 'inicio' | 'mapa' | 'educacion' | 'recomendaciones' | 'retos';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'inicio', label: 'Perfil' },
  { key: 'mapa', label: 'Mapa' },
  { key: 'educacion', label: 'Educacion' },
  { key: 'recomendaciones', label: 'Acciones' },
  { key: 'retos', label: 'Retos' },
];

const formatPct = (value: number): string => `${Math.round(value * 100)}%`;

const distance = (latA: number, lonA: number, latB: number, lonB: number): number => {
  const dLat = latA - latB;
  const dLon = lonA - lonB;
  return Math.sqrt(dLat * dLat + dLon * dLon);
};

const nearestZoneId = (latitude: number, longitude: number): string => {
  return zones
    .slice()
    .sort(
      (a, b) =>
        distance(latitude, longitude, a.latitude, a.longitude) -
        distance(latitude, longitude, b.latitude, b.longitude)
    )[0].id;
};

export default function App() {
  const scrollViewRef = useRef<ScrollView>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [locationMode, setLocationMode] = useState<'manual' | 'gps'>('manual');
  const [selectedZoneId, setSelectedZoneId] = useState(zones[0].id);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('inicio');
  const [quizSelection, setQuizSelection] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, string>>({});
  const [completedCourses, setCompletedCourses] = useState<Record<string, boolean>>({});
  const [challengeDone, setChallengeDone] = useState<Record<string, boolean>>({});
  const [layers, setLayers] = useState({
    verde: true,
    equipamiento: true,
    alimentario: false,
    marginacion: true,
  });

  const selectedZone = useMemo(
    () => zones.find((zone) => zone.id === selectedZoneId) ?? zones[0],
    [selectedZoneId]
  );

  const profile = useMemo(() => calculateIARM(selectedZone), [selectedZone]);
  const recommendations = useMemo(
    () => recommendationsByRisk(profile.riskLevel),
    [profile.riskLevel]
  );

  const completedCoursesCount = Object.values(completedCourses).filter(Boolean).length;
  const completedChallengesCount = Object.values(challengeDone).filter(Boolean).length;
  const challengePoints = weeklyChallenges
    .filter((challenge) => challengeDone[challenge.id])
    .reduce((sum, challenge) => sum + challenge.points, 0);

  const badges = [
    completedCoursesCount >= 3 ? 'Arquitecto Bioactivo' : null,
    completedChallengesCount >= 2 ? 'Disenador Preventivo' : null,
    completedCoursesCount >= 2 && completedChallengesCount >= 2 ? 'Agente Metabolico' : null,
  ].filter(Boolean) as string[];

  const handleGpsSelection = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso requerido', 'Activa el permiso de ubicacion para usar GPS.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nearest = nearestZoneId(position.coords.latitude, position.coords.longitude);
      setSelectedZoneId(nearest);
      Alert.alert('Ubicacion lista', 'Tu zona se asigno con el punto mas cercano del piloto.');
    } catch (error) {
      Alert.alert('GPS no disponible', 'No se pudo obtener ubicacion. Usa seleccion manual.');
    }
  };

  const handleFinishOnboarding = () => {
    if (!consentAccepted) {
      Alert.alert('Falta consentimiento', 'Debes aceptar terminos y consentimiento informado.');
      return;
    }

    if (!selectedZoneId) {
      Alert.alert('Ubicacion requerida', 'Selecciona una zona para calcular el perfil ambiental.');
      return;
    }

    setOnboardingDone(true);
  };

  const handleSubmitQuiz = (courseId: string, optionIndex: number) => {
    const course = courses.find((item) => item.id === courseId);
    if (!course) {
      return;
    }

    setQuizSelection((prev) => ({ ...prev, [courseId]: optionIndex }));
    const isCorrect = optionIndex === course.quiz.correctIndex;
    const feedbackPrefix = isCorrect ? 'Correcto. ' : 'Casi. ';
    setQuizFeedback((prev) => ({
      ...prev,
      [courseId]: `${feedbackPrefix}${course.quiz.feedback}`,
    }));
    setCompletedCourses((prev) => ({ ...prev, [courseId]: true }));
  };

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const toggleChallenge = (challengeId: string) => {
    setChallengeDone((prev) => ({ ...prev, [challengeId]: !prev[challengeId] }));
  };

  const handleTabPress = (tabKey: TabKey) => {
    setActiveTab(tabKey);
    const index = tabs.findIndex((t) => t.key === tabKey);
    scrollViewRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
  };

  const handleScrollEnd = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (tabs[index]) {
      setActiveTab(tabs[index].key);
    }
  };

  if (!onboardingDone) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.heroCard}>
            <Text style={styles.eyebrow}>ARQ-Salud Metabolica MX</Text>
            <Text style={styles.heroTitle}>MVP de prevencion metabolica y entorno urbano</Text>
            <Text style={styles.heroText}>
              Esta app es educativa y preventiva. No reemplaza diagnostico ni tratamiento medico.
            </Text>
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>1) Perfil inicial</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Nombre o alias"
              placeholderTextColor="#6b657c"
              style={styles.input}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email (opcional)"
              placeholderTextColor="#6b657c"
              style={styles.input}
              keyboardType="email-address"
            />
            <Text style={styles.helpText}>Modo invitado permitido. Minimizamos datos personales.</Text>
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>2) Ubicacion (GPS o manual)</Text>
            <View style={styles.segmentRow}>
              <Pressable
                style={[styles.segmentBtn, locationMode === 'manual' && styles.segmentBtnActive]}
                onPress={() => setLocationMode('manual')}
              >
                <Text style={[styles.segmentText, locationMode === 'manual' && styles.segmentTextActive]}>Manual</Text>
              </Pressable>
              <Pressable
                style={[styles.segmentBtn, locationMode === 'gps' && styles.segmentBtnActive]}
                onPress={() => setLocationMode('gps')}
              >
                <Text style={[styles.segmentText, locationMode === 'gps' && styles.segmentTextActive]}>GPS</Text>
              </Pressable>
            </View>

            {locationMode === 'gps' ? (
              <Pressable style={styles.primaryBtn} onPress={handleGpsSelection}>
                <Text style={styles.primaryBtnText}>Usar mi ubicacion</Text>
              </Pressable>
            ) : null}

            <Text style={styles.helpText}>Zona del piloto (Puebla):</Text>
            {zones.map((zone) => {
              const selected = selectedZoneId === zone.id;
              return (
                <Pressable
                  key={zone.id}
                  style={[styles.selectRow, selected && styles.selectRowActive]}
                  onPress={() => setSelectedZoneId(zone.id)}
                >
                  <Text style={styles.selectTitle}>{zone.name}</Text>
                  <Text style={styles.selectMeta}>
                    {zone.municipality}, {zone.state}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={[styles.checkboxRow, consentAccepted && styles.checkboxRowActive]}
            onPress={() => setConsentAccepted((prev) => !prev)}
          >
            <View style={[styles.checkbox, consentAccepted && styles.checkboxActive]} />
            <Text style={styles.checkboxLabel}>
              Acepto terminos, uso educativo de la app y consentimiento de ubicacion.
            </Text>
          </Pressable>

          <Pressable style={styles.primaryBtn} onPress={handleFinishOnboarding}>
            <Text style={styles.primaryBtnText}>Entrar al MVP</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.appHeader}>
        <Text style={styles.appTitle}>ARQ-Salud Metabolica MX</Text>
        <Text style={styles.appSubtitle}>
          {displayName ? `${displayName} · ` : ''}
          {selectedZone.name}
        </Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleScrollEnd}
        style={{ flex: 1 }}
      >
        {/* TAB INICIO */}
        <View style={{ width: SCREEN_WIDTH }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.pageSection}>
              <View style={styles.metricCard}>
                <Text style={styles.metricTitle}>Indice IARM</Text>
                <Text style={styles.metricValue}>{Math.round(profile.iarmScore * 100)} / 100</Text>
                <Text style={styles.metricBadge}>Riesgo {profile.riskLevel}</Text>
                <Text style={styles.metricText}>{iarmExplanation(profile)}</Text>
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Perfil metabolico ambiental de tu zona</Text>
                <Text style={styles.rowText}>Sedentarismo territorial: {formatPct(profile.sedentarismRisk)}</Text>
                <Text style={styles.rowText}>Baja area verde: {formatPct(profile.lowGreenRisk)}</Text>
                <Text style={styles.rowText}>Alta densidad: {formatPct(profile.highDensityRisk)}</Text>
                <Text style={styles.rowText}>Bajo equipamiento activo: {formatPct(profile.lowEquipmentRisk)}</Text>
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Transparencia de datos</Text>
                <Text style={styles.helpText}>Actualizacion: {selectedZone.updatedAt}</Text>
                {selectedZone.sources.map((source) => (
                  <Text key={source} style={styles.rowText}>
                    • {source}
                  </Text>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>

        {/* TAB MAPA */}
        <View style={{ width: SCREEN_WIDTH }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.pageSection}>
              <View style={styles.metricCard}>
                <Text style={styles.metricTitle}>Mapa de entorno saludable</Text>
                <Text style={styles.metricText}>
                  Vista inicial con capas activables para exploracion educativa por zona.
                </Text>
              </View>

              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                  initialRegion={{
                    latitude: selectedZone.latitude,
                    longitude: selectedZone.longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }}
                >
                  {zones.map(z => (
                    <Marker
                      key={z.id}
                      coordinate={{ latitude: z.latitude, longitude: z.longitude }}
                      title={z.name}
                      description={`Riesgo: ${calculateIARM(z).riskLevel}`}
                      pinColor={z.id === selectedZone.id ? '#10B981' : '#F59E0B'}
                    />
                  ))}
                </MapView>
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Capas</Text>
                {Object.entries(layers).map(([layerKey, enabled]) => (
                  <Pressable
                    key={layerKey}
                    style={[styles.layerRow, enabled && styles.layerRowActive]}
                    onPress={() => toggleLayer(layerKey as keyof typeof layers)}
                  >
                    <Text style={styles.selectTitle}>{layerKey}</Text>
                    <Text style={styles.selectMeta}>{enabled ? 'Activa' : 'Inactiva'}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Variables territoriales</Text>
                <Text style={styles.rowText}>Densidad poblacional: {selectedZone.populationDensity.toLocaleString()}</Text>
                <Text style={styles.rowText}>Acceso a verde: {formatPct(selectedZone.greenAccessIndex)}</Text>
                <Text style={styles.rowText}>Marginacion: {formatPct(selectedZone.marginalizationIndex)}</Text>
                <Text style={styles.rowText}>Equipamiento deportivo: {formatPct(selectedZone.sportsEquipmentIndex)}</Text>
                <Text style={styles.rowText}>Caminabilidad: {formatPct(selectedZone.walkabilityIndex)}</Text>
                <Text style={styles.rowText}>
                  Entorno alimentario riesgoso: {formatPct(selectedZone.riskyFoodEnvironmentIndex)}
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* TAB EDUCACION */}
        <View style={{ width: SCREEN_WIDTH }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.pageSection}>
              <View style={styles.metricCard}>
                <Text style={styles.metricTitle}>Microcursos + quiz</Text>
                <Text style={styles.metricText}>
                  Completados: {completedCoursesCount}/{courses.length}
                </Text>
              </View>

              {courses.map((course) => {
                const selected = quizSelection[course.id];
                return (
                  <View key={course.id} style={styles.panel}>
                    <Text style={styles.panelTitle}>{course.title}</Text>
                    <Text style={styles.helpText}>{course.summary}</Text>
                    <Text style={styles.helpText}>Duracion estimada: {course.durationMin} min</Text>
                    {course.keyPoints.map((point) => (
                      <Text key={point} style={styles.rowText}>
                        • {point}
                      </Text>
                    ))}

                    <Text style={styles.quizQuestion}>{course.quiz.question}</Text>
                    {course.quiz.options.map((option, index) => (
                      <Pressable
                        key={option}
                        style={[styles.optionBtn, selected === index && styles.optionBtnSelected]}
                        onPress={() => handleSubmitQuiz(course.id, index)}
                      >
                        <Text style={styles.optionText}>{option}</Text>
                      </Pressable>
                    ))}

                    {quizFeedback[course.id] ? <Text style={styles.feedbackText}>{quizFeedback[course.id]}</Text> : null}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* TAB RECOMENDACIONES */}
        <View style={{ width: SCREEN_WIDTH }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.pageSection}>
              <View style={styles.metricCard}>
                <Text style={styles.metricTitle}>Arquitectura preventiva</Text>
                <Text style={styles.metricText}>Sugerencias para riesgo {profile.riskLevel}.</Text>
              </View>

              {recommendations.map((recommendation) => (
                <View key={recommendation.id} style={styles.panel}>
                  <Text style={styles.panelTitle}>{recommendation.title}</Text>
                  <Text style={styles.helpText}>Objetivo: {recommendation.objective}</Text>
                  {recommendation.steps.map((step) => (
                    <Text key={step} style={styles.rowText}>
                      • {step}
                    </Text>
                  ))}
                  <Text style={styles.rowText}>Esfuerzo: {recommendation.effort}</Text>
                  <Text style={styles.rowText}>Impacto esperado: {recommendation.expectedImpact}</Text>
                  <Text style={styles.rowText}>Seguridad: {recommendation.safety}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* TAB RETOS */}
        <View style={{ width: SCREEN_WIDTH }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.pageSection}>
              <View style={styles.metricCard}>
                <Text style={styles.metricTitle}>Progreso semanal</Text>
                <Text style={styles.metricText}>
                  Retos completados: {completedChallengesCount}/{weeklyChallenges.length}
                </Text>
                <Text style={styles.metricText}>Puntos: {challengePoints}</Text>
              </View>

              {weeklyChallenges.map((challenge) => {
                const done = !!challengeDone[challenge.id];
                return (
                  <Pressable
                    key={challenge.id}
                    style={[styles.panel, done && styles.challengeDoneCard]}
                    onPress={() => toggleChallenge(challenge.id)}
                  >
                    <Text style={styles.panelTitle}>{challenge.title}</Text>
                    <Text style={styles.helpText}>{challenge.description}</Text>
                    <Text style={styles.rowText}>{done ? 'Completado' : 'Pendiente'} · {challenge.points} pts</Text>
                  </Pressable>
                );
              })}

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Insignias</Text>
                {badges.length === 0 ? (
                  <Text style={styles.helpText}>Sigue avanzando para desbloquear insignias.</Text>
                ) : (
                  badges.map((badge) => (
                    <Text key={badge} style={styles.rowText}>
                      • {badge}
                    </Text>
                  ))
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tabBtn, activeTab === tab.key && styles.tabBtnActive]}
            onPress={() => handleTabPress(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    paddingTop: 16,
    gap: 32,
  },
  heroCard: {
    paddingVertical: 10,
    gap: 12,
  },
  eyebrow: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FAFAFA',
    fontSize: 32,
    fontFamily: 'serif',
    letterSpacing: -0.5,
  },
  heroText: {
    color: '#A1A1AA',
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    gap: 16,
  },
  panelTitle: {
    color: '#FAFAFA',
    fontSize: 20,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
    paddingBottom: 12,
  },
  input: {
    backgroundColor: '#09090B',
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FAFAFA',
    fontSize: 16,
  },
  helpText: {
    color: '#A1A1AA',
    fontSize: 14,
    lineHeight: 22,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#09090B',
    borderWidth: 1,
    borderColor: '#27272A',
    padding: 6,
    borderRadius: 100,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 100,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FAFAFA',
  },
  segmentText: {
    color: '#A1A1AA',
    fontWeight: '600',
    fontSize: 14,
  },
  segmentTextActive: {
    color: '#000000',
  },
  primaryBtn: {
    backgroundColor: '#FAFAFA',
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryBtnText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 16,
  },
  selectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
  },
  selectRowActive: {
    borderBottomColor: '#10B981',
  },
  selectTitle: {
    color: '#FAFAFA',
    fontWeight: '500',
    fontSize: 16,
  },
  selectMeta: {
    color: '#71717A',
    fontSize: 13,
  },
  checkboxRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  checkboxRowActive: {
    opacity: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#71717A',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  checkboxLabel: {
    color: '#A1A1AA',
    flex: 1,
    lineHeight: 22,
    fontSize: 14,
  },
  appHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
  },
  appTitle: {
    color: '#FAFAFA',
    fontSize: 24,
    fontFamily: 'serif',
  },
  appSubtitle: {
    color: '#A1A1AA',
    fontSize: 15,
    marginTop: 4,
  },
  pageSection: {
    gap: 40,
  },
  metricCard: {
    marginBottom: 8,
  },
  metricTitle: {
    color: '#71717A',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  metricValue: {
    color: '#FAFAFA',
    fontSize: 56,
    fontWeight: '300',
    letterSpacing: -2,
  },
  metricBadge: {
    color: '#000000',
    backgroundColor: '#10B981',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 100,
    fontWeight: '700',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 16,
  },
  metricText: {
    color: '#A1A1AA',
    lineHeight: 24,
    fontSize: 15,
  },
  rowText: {
    color: '#FAFAFA',
    lineHeight: 26,
    fontSize: 15,
  },
  mapContainer: {
    height: 350,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#18181B',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  layerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
  },
  layerRowActive: {
    borderBottomColor: '#10B981',
  },
  quizQuestion: {
    color: '#FAFAFA',
    fontSize: 18,
    marginTop: 16,
    marginBottom: 12,
    fontWeight: '600',
    lineHeight: 26,
  },
  optionBtn: {
    backgroundColor: '#09090B',
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  optionBtnSelected: {
    borderColor: '#10B981',
    backgroundColor: '#042F2E',
  },
  optionText: {
    color: '#FAFAFA',
    fontSize: 15,
    lineHeight: 22,
  },
  feedbackText: {
    marginTop: 16,
    color: '#34D399',
    lineHeight: 22,
    fontSize: 15,
  },
  challengeDoneCard: {
    opacity: 0.5,
  },
  tabBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 30,
    borderRadius: 100,
    backgroundColor: 'rgba(24, 24, 27, 0.95)',
    borderWidth: 1,
    borderColor: '#3F3F46',
    padding: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tabBtn: {
    flex: 1,
    borderRadius: 100,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#FAFAFA',
  },
  tabText: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#000000',
  },
});
