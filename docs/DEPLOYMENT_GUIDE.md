# Dhadkan AI Deployment Guide

## PHC / ASHA Campaign Deployment

---

## 1. Pre-Deployment Checklist

### 1.1 Hardware Requirements

```yaml
Minimum Device Specifications:
  Smartphone:
    - Android 8.0+ or iOS 13.0+
    - 3GB RAM minimum (4GB recommended)
    - 32GB storage (8GB free minimum)
    - Camera: 8MP rear (12MP recommended)
    - Battery: 3000mAh minimum
  
  Recommended Models (India market):
    Budget: Redmi 10, Realme Narzo 50, Samsung Galaxy A03s
    Mid-range: Redmi Note 11, Realme 9, Samsung Galaxy A33
    Premium: OnePlus Nord CE, Samsung Galaxy A54, iPhone SE

Power Requirements:
  - USB-C charger (18W minimum)
  - Power bank: 10000mAh for field operations
  - Solar charger (optional): 20W for remote areas

Optional Accessories:
  - Tripod/phone holder for consistent capture
  - Ring light (battery-powered) for indoor screening
  - Portable printer (thermal) for referral slips
```

### 1.2 Software Installation

```bash
# Android Installation
1. Download APK from: https://dhadkan ai.app/download/android
2. Enable "Install from Unknown Sources" in Settings > Security
3. Install the APK
4. Grant required permissions:
   - Camera (required)
   - Storage (required)
   - Location (optional, for geo-tagging)
   - Microphone (for voice UI)

# iOS Installation
1. Install via TestFlight: https://dhadkan ai.app/download/ios
2. Or scan QR code provided by deployment coordinator
3. Trust the developer certificate in Settings > General > Device Management

# First Launch Setup
1. Select language (11 options)
2. Set deployment mode: ASHA / Clinic / Research
3. Enter facility code and worker ID
4. Complete calibration capture (follow on-screen guide)
5. Run offline self-test to verify functionality
```

### 1.3 Pre-Campaign Preparation

```yaml
Data Preparation:
  - Pre-load village/block/district list for the campaign area
  - Import household registry if available (CSV format)
  - Verify sync endpoint connectivity (if any network available)

Training Materials:
  - Watch in-app tutorial video (5 minutes)
  - Practice captures on 3 volunteers
  - Review referral protocol with supervisor
  - Memorize emergency escalation numbers

Logistics:
  - Charge all devices to 100%
  - Pack backup power banks
  - Print emergency contact cards
  - Prepare consent forms (if paper backup needed)
```

---

## 2. Campaign Operations

### 2.1 Daily Startup Procedure

```bash
# Morning Checklist (Before Starting Screenings)

1. POWER CHECK
   □ Device battery > 80%
   □ Power bank charged and accessible
   □ Charger available if facility has power

2. STORAGE CHECK
   □ Free storage > 2GB
   □ If low: sync completed screenings OR clear old synced data

3. APP CHECK
   □ Launch Dhadkan AI app
   □ Verify model is loaded (green indicator)
   □ Run "Self-Test" from Settings menu
   □ Confirm offline mode is working

4. CAPTURE ENVIRONMENT
   □ Identify well-lit indoor area
   □ Setup tripod/holder if available
   □ Test lighting with sample capture
   □ Adjust position if quality score < 70%

5. DOCUMENTATION READY
   □ Daily register accessible
   □ Referral slip book/printer ready
   □ Emergency contact list visible
```

### 2.2 Standard Screening Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Dhadkan AI Screening Flow                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. REGISTRATION (2-3 min)                                       │
│     ├── Tap "New Screening"                                      │
│     ├── Enter/Select patient (name, age, sex)                    │
│     ├── Complete medical history (voice or tap)                  │
│     └── Obtain verbal consent (checkbox)                         │
│                                                                  │
│  2. CAPTURE (1-2 min)                                           │
│     ├── Follow voice guidance for FACE capture                   │
│     │   ├── Frontal view                                        │
│     │   ├── Left 45° (for earlobe)                              │
│     │   └── Right 45° (for earlobe)                             │
│     ├── Follow voice guidance for TONGUE capture                 │
│     │   └── Dorsal view (stick tongue out)                      │
│     └── Review quality scores (retry if < 70%)                   │
│                                                                  │
│  3. ANALYSIS (5-15 sec)                                         │
│     ├── Automatic preprocessing                                  │
│     ├── AI inference (model runs on device)                      │
│     └── Results generation                                       │
│                                                                  │
│  4. RESULTS & ACTION (1 min)                                    │
│     ├── View risk band (color-coded)                            │
│     ├── Hear audio summary (local language)                      │
│     ├── IF HIGH RISK:                                           │
│     │   ├── Generate referral slip                               │
│     │   ├── Print or show QR code                               │
│     │   └── Explain next steps to patient                       │
│     └── Mark screening complete                                  │
│                                                                  │
│  TOTAL TIME: 4-6 minutes per patient                            │
│  TARGET THROUGHPUT: 10-15 patients/hour                          │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 ASHA Batch Mode

```yaml
Batch Mode Features:
  - Household grouping for efficient registration
  - Quick-add family members with shared demographics
  - Batch referral generation (single PDF for household)
  - Summary statistics per session

Enabling Batch Mode:
  1. Long-press "New Screening" button
  2. Select "Start Batch Session"
  3. Enter household ID or create new
  4. Add family members sequentially
  5. Screen all members
  6. Generate batch summary

Batch Session End:
  - View session summary (total screened, risk distribution)
  - Generate household referral if any high-risk
  - Sync to server when connected
  - Print daily summary report
```

---

## 3. Offline Operations

### 3.1 Understanding Offline Mode

```yaml
What Works Offline:
  ✓ All screening functions (capture, analysis, results)
  ✓ Patient registration and history
  ✓ Referral slip generation (PDF/QR)
  ✓ Voice guidance in all languages
  ✓ Local data storage (encrypted)
  ✓ Batch mode operations

What Requires Connectivity:
  ✗ Sync to central server
  ✗ App updates
  ✗ Remote monitoring by supervisor
  ✗ Analytics dashboard access

Data Storage Capacity:
  - Each screening: ~2-3 MB (with images)
  - 8GB free storage = ~2,500 screenings
  - Recommend sync every 500 screenings or weekly
```

### 3.2 Sync Protocol

```bash
# Opportunistic Sync (Automatic)

When connectivity detected:
1. App checks for pending sync records
2. Uploads in priority order:
   - High-risk results (urgent)
   - Completed screenings
   - Patient records
   - Images (last, largest)
3. Downloads:
   - App updates (if available)
   - Updated village/facility lists
   - Configuration changes

# Manual Sync (User-Initiated)

1. Go to Settings > Sync
2. View pending items count
3. Tap "Sync Now"
4. Wait for completion (progress shown)
5. Verify "Last Synced" timestamp

# Sync Troubleshooting

If sync fails:
- Check network connectivity
- Verify facility code is correct
- Try again after moving to better signal area
- If repeated failures: note error code, contact support
```

### 3.3 Data Retention Policy

```yaml
On-Device Retention:
  Synced Data:
    - Keep for 30 days after sync
    - Automatically cleared to free space
    - Can be re-downloaded if needed
  
  Unsynced Data:
    - Never auto-deleted
    - Alert shown if storage critical
    - Must sync before deletion

Image Compression:
  - Original: 2-3 MB per image
  - After analysis: can compress to 200KB
  - Settings option: "Compress after analysis"
  
Backup Recommendations:
  - Weekly backup to SD card (if available)
  - Monthly backup to district office computer
```

---

## 4. Referral Protocol

### 4.1 Risk-Based Actions

```yaml
Risk Band Actions:

VERY LOW (Band 1) - Green:
  - Lifestyle counseling
  - No immediate referral needed
  - Recommend screening in 2 years
  - Generate "Healthy Heart" card

LOW (Band 2) - Light Green:
  - Lifestyle counseling
  - Monitor for symptoms
  - Recommend screening in 1 year
  - Optional: inform PHC on next visit

INTERMEDIATE (Band 3) - Yellow:
  - Generate referral slip
  - Recommend PHC visit within 1 month
  - Advise symptom monitoring
  - Follow-up call in 2 weeks

ELEVATED (Band 4) - Orange:
  - Generate PRIORITY referral
  - Recommend PHC visit within 1 week
  - Contact PHC to inform
  - Follow-up call in 1 week

HIGH (Band 5) - Red:
  - Generate URGENT referral
  - Immediate action required
  - Contact PHC/CHC immediately
  - Arrange transport if needed
  - Follow-up within 48 hours
```

### 4.2 Referral Slip Contents

```
┌─────────────────────────────────────────────────────────────────┐
│                     Dhadkan AI REFERRAL SLIP                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Patient: [Name]                   Date: [DD/MM/YYYY]           │
│  Age/Sex: [XX]/[M/F]               ID: [Dhadkan-XXXXX]             │
│  Village: [Name]                   Referral: [PRIORITY]          │
│                                                                  │
│  ┌─────────────┐                                                │
│  │   [QR CODE] │    Screening Summary:                          │
│  │             │    • CAD Risk: ELEVATED (Band 4)               │
│  │             │    • Vessel Concern: LAD (moderate)            │
│  │             │    • Key Markers: Frank's sign (+), tongue     │
│  └─────────────┘      coating (yellow)                          │
│                                                                  │
│  Referred By: [ASHA Name] | [Facility Code]                     │
│  Refer To: [PHC Name] | Contact: [Phone]                        │
│                                                                  │
│  RECOMMENDED TESTS:                                              │
│  □ ECG  □ Lipid Profile  □ Blood Sugar  □ Cardiology Consult   │
│                                                                  │
│  Note: This is an AI-assisted screening. Clinical confirmation  │
│  required. Not a diagnosis.                                      │
│                                                                  │
│  Scan QR for full report | Valid for 30 days                    │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 Referral Tracking

```yaml
In-App Tracking:
  - Mark referral as "Given to Patient"
  - Option: "Called PHC to Inform"
  - Track: "Patient Visited PHC" (manual update)
  - Track: "Test Results Received" (manual update)

Follow-Up Reminders:
  - Automatic reminder for pending follow-ups
  - Daily summary of high-risk patients needing contact
  - Weekly report of unresolved urgent referrals

Escalation:
  - If urgent referral unresolved after 48 hours: auto-alert supervisor
  - If elevated referral unresolved after 7 days: reminder
```

---

## 5. Troubleshooting

### 5.1 Common Issues

```yaml
Issue: "Analysis Failed" Error
Causes:
  - Low memory
  - Image quality too poor
  - Model not loaded
Solutions:
  1. Close other apps, retry
  2. Retake photos with better lighting
  3. Go to Settings > Model > Reload
  4. If persists: restart app

Issue: Poor Image Quality Scores
Causes:
  - Insufficient lighting
  - Camera shake/blur
  - Wrong distance/angle
Solutions:
  1. Move to brighter area or use ring light
  2. Use tripod or brace phone
  3. Follow voice guide distance instructions
  4. Clean camera lens

Issue: App Crashes
Solutions:
  1. Force close and reopen
  2. Check storage (need 1GB free)
  3. Restart phone
  4. If repeated: note error, reinstall app

Issue: Voice Guidance Not Working
Solutions:
  1. Check phone volume (not muted)
  2. Settings > Language > Redownload voice pack
  3. Check if correct language selected

Issue: Sync Fails Repeatedly
Solutions:
  1. Verify internet connection
  2. Check facility code in Settings
  3. Wait 5 minutes, retry
  4. Contact support with error code
```

### 5.2 Emergency Procedures

```yaml
Patient Collapses During Screening:
  1. STOP screening immediately
  2. Assess consciousness and breathing
  3. Call emergency services (108)
  4. Begin CPR if trained and needed
  5. Do NOT continue AI screening

Device Lost/Stolen:
  1. Report immediately to supervisor
  2. Device will be remote-locked (if online)
  3. All data is encrypted, not accessible
  4. Replacement device will need re-registration

Data Corruption Suspected:
  1. Do NOT sync
  2. Note which screenings affected
  3. Contact technical support
  4. They will guide recovery process

Natural Disaster / Emergency:
  1. Prioritize personal safety
  2. Secure devices if possible
  3. All data is locally encrypted
  4. Resume operations when safe
```

---

## 6. Quality Assurance

### 6.1 Daily Quality Checks

```yaml
Before First Screening:
  □ Capture quality test passed (score > 80%)
  □ Voice guidance working
  □ Storage > 2GB free
  □ Battery > 80%

Every 10 Screenings:
  □ Review quality scores (average > 70%)
  □ Check for pattern of low scores (retrain if needed)

End of Day:
  □ Review day's screenings count
  □ Check high-risk patient follow-up status
  □ Verify data saved (count matches register)
  □ Plug in to charge overnight
```

### 6.2 Supervisor Oversight

```yaml
Daily (Remote):
  - Review sync status of all workers
  - Flag workers with zero/low screenings
  - Check urgent referral resolutions

Weekly:
  - Quality score analysis per worker
  - Referral completion rates
  - Common error patterns
  - Training needs identification

Monthly:
  - Device health checks
  - App updates deployment
  - Performance benchmarking
  - Campaign progress review
```

---

## 7. Contact & Support

```yaml
Technical Support:
  Phone: 1800-XXX-XXXX (toll-free)
  WhatsApp: +91-XXXXX-XXXXX
  Email: support@dhadkan ai.health
  Hours: 8 AM - 8 PM IST, Mon-Sat

Escalation:
  Level 1: WhatsApp support (< 4 hours)
  Level 2: Phone call with technician (same day)
  Level 3: On-site support (within 48 hours)

Medical Emergency:
  Contact local emergency services: 108
  District Health Officer: [Local Number]

App Feedback:
  In-app: Settings > Feedback
  Or email: feedback@dhadkan ai.health
```

---

## Appendix A: Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────┐
│              Dhadkan AI QUICK REFERENCE CARD                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STARTUP: Launch App → Green Light → Start Screening            │
│                                                                  │
│  CAPTURE TIPS:                                                   │
│  • Face: 30-50cm distance, frontal + both sides                 │
│  • Tongue: Stick out fully, good lighting                       │
│  • Quality score must be > 70%                                  │
│                                                                  │
│  RISK COLORS:                                                    │
│  🟢 Very Low   🟡 Low/Intermediate   🟠 Elevated   🔴 High       │
│                                                                  │
│  HIGH RISK ACTION:                                               │
│  1. Generate referral  2. Inform PHC  3. Follow up              │
│                                                                  │
│  SYNC: Settings → Sync → When connected                         │
│                                                                  │
│  HELP: Settings → Help → Or call 1800-XXX-XXXX                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

*Document Version: 1.0 | Last Updated: January 2026*
*For the latest version, check: https://dhadkan ai.health/docs/deployment*
