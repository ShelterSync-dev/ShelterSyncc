// ============================================
// FIREBASE CONFIGURATION
// ============================================

// Import Firebase
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-auth.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js';
import { getDatabase, ref, onValue, push, remove, update } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-database.js';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.5.0/firebase-storage.js';

// Your Firebase Config (Get from Firebase Console)
// ⚠️ REPLACE THESE WITH YOUR OWN VALUES
const firebaseConfig = {
    apiKey: "AIzaSyAcQ2B4SWOGlU_Mi08cS4Q7JaqjL5Ny-pw",
  authDomain: "sheltersync-94d6b.firebaseapp.com",
  projectId: "sheltersync-94d6b",
  storageBucket: "sheltersync-94d6b.firebasestorage.app",
  messagingSenderId: "305700975416",
  appId: "1:305700975416:web:f0082f3ac7d0eaeb05c7cd",
  measurementId: "G-8X66S1XGWR",
  databaseURL:"https://sheltersync-94d6b-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const storage = getStorage(app);

// ============================================
// DATABASE HELPER FUNCTIONS
// ============================================

// GET ALL DOGS FROM FIREBASE
export function getAllDogsFromFirebase(callback) {
    const dogsRef = ref(database, 'dogs');
    onValue(dogsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const dogsArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(dogsArray);
        } else {
            callback([]);
        }
    });
}

// GET SINGLE DOG BY ID
export function getDogFromFirebase(dogId, callback) {
    const dogRef = ref(database, `dogs/${dogId}`);
    onValue(dogRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            callback({
                firebaseId: dogId,
                ...data
            });
        }
    });
}

// GET DOGS BY CITY
export function getDogsByCityFromFirebase(city, callback) {
    console.log('🔍 getDogsByCityFromFirebase called with city:', city);
    
    const dogsRef = ref(database, 'dogs');
    onValue(dogsRef, (snapshot) => {
        console.log('📸 Snapshot received from Firebase');
        const data = snapshot.val();
        console.log('📦 Raw data from Firebase:', data);
        
        if (data) {
            const dogsArray = Object.entries(data)
                .map(([key, value]) => {
                    console.log(`🐕 Processing dog ${key}:`, value);
                    return {
                        firebaseId: key,
                        ...value
                    };
                })
                .filter(dog => {
                    const matches = dog.city === city;
                    console.log(`🔎 Dog "${dog.name}" city: "${dog.city}" === "${city}" ? ${matches}`);
                    return matches;
                });
            
            console.log('✅ Final dogs array for city:', dogsArray);
            callback(dogsArray);
        } else {
            console.log('❌ No data in Firebase at all');
            callback([]);
        }
    }, (error) => {
        console.error("❌ Error fetching dogs from Firebase:", error);
        callback([]);
    });
}

// ADD NEW DOG TO FIREBASE
export async function addDogToFirebase(dogData) {
    try {
        const dogsRef = ref(database, 'dogs');
        const newDogRef = await push(dogsRef, dogData);
        return newDogRef.key;
    } catch (error) {
        console.error('Error adding dog:', error);
        throw error;
    }
}

// UPDATE DOG IN FIREBASE
export async function updateDogInFirebase(dogId, dogData) {
    try {
        const dogRef = ref(database, `dogs/${dogId}`);
        await update(dogRef, dogData);
    } catch (error) {
        console.error('Error updating dog:', error);
        throw error;
    }
}

// DELETE DOG FROM FIREBASE
export async function deleteDogFromFirebase(dogId) {
    try {
        const dogRef = ref(database, `dogs/${dogId}`);
        await remove(dogRef);
    } catch (error) {
        console.error('Error deleting dog:', error);
        throw error;
    }
}

// GET ALL SHELTERS FROM FIREBASE
export function getAllSheltersFromFirebase(callback) {
    const sheltersRef = ref(database, 'shelters');
    onValue(sheltersRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const sheltersArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(sheltersArray);
        } else {
            callback([]);
        }
    });
}

// GET SHELTERS BY CITY FROM FIREBASE
export function getSheltersByCityFromFirebase(city, callback) {
    const sheltersRef = ref(database, 'shelters');
    onValue(sheltersRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const sheltersArray = Object.entries(data)
                .map(([key, value]) => ({
                    firebaseId: key,
                    ...value
                }))
                .filter(shelter => shelter.city === city);
            callback(sheltersArray);
        } else {
            callback([]);
        }
    });
}

// UPLOAD IMAGE TO FIREBASE STORAGE
export async function uploadImageToFirebase(file) {
    try {
        const fileName = `dogs/${Date.now()}_${file.name}`;
        const fileRef = storageRef(storage, fileName);
        await uploadBytes(fileRef, file);
        const downloadURL = await getDownloadURL(fileRef);
        return downloadURL;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
}

export { database, storage };

// ============================================
// FORMS - ADOPTION APPLICATIONS
// ============================================

// SUBMIT ADOPTION FORM
export async function submitAdoptionFormToFirebase(formData) {
    try {
        const formsRef = ref(database, 'adoptionForms');
        const newFormRef = await push(formsRef, {
            ...formData,
            submittedAt: new Date().toISOString(),
            status: 'pending'  // pending, approved, rejected
        });
        console.log("✅ Adoption form submitted with ID:", newFormRef.key);
        return newFormRef.key;
    } catch (error) {
        console.error('❌ Error submitting form:', error);
        throw error;
    }
}

// GET ALL ADOPTION FORMS (For Admin)
export function getAllAdoptionFormsFromFirebase(callback) {
    const formsRef = ref(database, 'adoptionForms');
    onValue(formsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const formsArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(formsArray);
        } else {
            callback([]);
        }
    }, (error) => {
        console.error("Error fetching forms:", error);
        callback([]);
    });
}

// GET ADOPTION FORM BY ID
export function getAdoptionFormFromFirebase(formId, callback) {
    const formRef = ref(database, `adoptionForms/${formId}`);
    onValue(formRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            callback({
                firebaseId: formId,
                ...data
            });
        }
    });
}

// UPDATE ADOPTION FORM STATUS
export async function updateAdoptionFormStatus(formId, status) {
    try {
        const formRef = ref(database, `adoptionForms/${formId}`);
        await update(formRef, {
            status: status,
            updatedAt: new Date().toISOString()
        });
        console.log("✅ Form status updated to:", status);
    } catch (error) {
        console.error('❌ Error updating form:', error);
        throw error;
    }
}

// DELETE ADOPTION FORM
export async function deleteAdoptionFormFromFirebase(formId) {
    try {
        const formRef = ref(database, `adoptionForms/${formId}`);
        await remove(formRef);
        console.log("✅ Form deleted successfully");
    } catch (error) {
        console.error('❌ Error deleting form:', error);
        throw error;
    }
}

// ============================================
// CONTACT FORMS
// ============================================

// SUBMIT CONTACT FORM
export async function submitContactFormToFirebase(formData) {
    try {
        const contactRef = ref(database, 'contactForms');
        const newFormRef = await push(contactRef, {
            ...formData,
            submittedAt: new Date().toISOString(),
            read: false
        });
        console.log("✅ Contact form submitted with ID:", newFormRef.key);
        return newFormRef.key;
    } catch (error) {
        console.error('❌ Error submitting contact form:', error);
        throw error;
    }
}

// GET ALL CONTACT FORMS (For Admin)
export function getAllContactFormsFromFirebase(callback) {
    const formsRef = ref(database, 'contactForms');
    onValue(formsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const formsArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(formsArray);
        } else {
            callback([]);
        }
    });
}

// MARK CONTACT FORM AS READ
export async function markContactFormAsRead(formId) {
    try {
        const formRef = ref(database, `contactForms/${formId}`);
        await update(formRef, { read: true });
    } catch (error) {
        console.error('❌ Error marking form as read:', error);
    }
}

// DELETE CONTACT FORM
export async function deleteContactFormFromFirebase(formId) {
    try {
        const formRef = ref(database, `contactForms/${formId}`);
        await remove(formRef);
        console.log("✅ Contact form deleted");
    } catch (error) {
        console.error('❌ Error deleting contact form:', error);
        throw error;
    }
}

// ============================================
// NEWSLETTER SUBSCRIPTIONS
// ============================================

// SUBSCRIBE TO NEWSLETTER
export async function subscribeToNewsletterFirebase(email) {
    try {
        const subscribersRef = ref(database, 'newsletter');
        const newSubRef = await push(subscribersRef, {
            email: email,
            subscribedAt: new Date().toISOString(),
            active: true
        });
        console.log("✅ Subscribed to newsletter:", newSubRef.key);
        return newSubRef.key;
    } catch (error) {
        console.error('❌ Error subscribing:', error);
        throw error;
    }
}

// GET ALL NEWSLETTER SUBSCRIBERS (For Admin)
export function getAllNewsletterSubscribersFromFirebase(callback) {
    const subscribersRef = ref(database, 'newsletter');
    onValue(subscribersRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const subscribersArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(subscribersArray);
        } else {
            callback([]);
        }
    });
}

// ============================================
// FIREBASE AUTHENTICATION
// ============================================

const auth = getAuth(app);

export { auth };

// ============================================
// SHELTER AUTHENTICATION FUNCTIONS
// ============================================

// REGISTER NEW SHELTER
export async function registerShelter(email, password, shelterInfo) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;
        
        // Store shelter info in database
        const sheltersRef = ref(database, `shelters/${userId}`);
        await push(sheltersRef, {
            firebaseId: userId,
            ownerId: userId,
            email: email,
            name: shelterInfo.name,
            city: shelterInfo.city,
            phone: shelterInfo.phone,
            address: shelterInfo.address,
            website: shelterInfo.website,
            description: shelterInfo.description,
            logo: shelterInfo.logo || "",
            createdAt: new Date().toISOString(),
            isVerified: false,
            dogsManaged: 0,
            totalDonations: 0,
            activeCampaigns: 0
        });

        console.log("✅ Shelter registered successfully:", userId);
        return userId;
    } catch (error) {
        console.error('❌ Error registering shelter:', error);
        throw error;
    }
}

// LOGIN SHELTER
export async function loginShelter(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;
        console.log("✅ Shelter logged in successfully:", userId);
        return userId;
    } catch (error) {
        console.error('❌ Error logging in shelter:', error);
        throw error;
    }
}

// LOGOUT SHELTER
export async function logoutShelter() {
    try {
        await signOut(auth);
        console.log("✅ Shelter logged out successfully");
    } catch (error) {
        console.error('❌ Error logging out:', error);
        throw error;
    }
}

// GET CURRENT LOGGED-IN SHELTER
export function getCurrentShelter(callback) {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            callback({
                uid: user.uid,
                email: user.email
            });
        } else {
            callback(null);
        }
    });
}

// GET SHELTER PROFILE
export function getShelterProfile(shelterId, callback) {
    const shelterRef = ref(database, `shelters/${shelterId}`);
    onValue(shelterRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const shelterArray = Object.entries(data).map(([key, value]) => ({
                firebaseId: key,
                ...value
            }));
            callback(shelterArray[0]); // Return first (should be only one)
        } else {
            callback(null);
        }
    });
}

// UPDATE SHELTER PROFILE
export async function updateShelterProfile(shelterId, shelterData) {
    try {
        const shelterRef = ref(database, `shelters/${shelterId}/${shelterId}`);
        await update(shelterRef, {
            ...shelterData,
            updatedAt: new Date().toISOString()
        });
        console.log("✅ Shelter profile updated successfully");
    } catch (error) {
        console.error('❌ Error updating profile:', error);
        throw error;
    }
}

// RESET PASSWORD
export async function resetShelterPassword(email) {
    try {
        await sendPasswordResetEmail(auth, email);
        console.log("✅ Password reset email sent");
        return true;
    } catch (error) {
        console.error('❌ Error sending password reset:', error);
        throw error;
    }
}

// ============================================
// SHELTER CAMPAIGNS (Emergency Fundraiser)
// ============================================

// CREATE NEW CAMPAIGN
export async function createCampaign(shelterId, campaignData) {
    try {
        const campaignRef = ref(database, 'campaigns');
        const newCampaignRef = await push(campaignRef, {
            shelterId: shelterId,
            title: campaignData.title,
            description: campaignData.description,
            goalAmount: parseFloat(campaignData.goalAmount),
            currentAmount: 0,
            urgency: campaignData.urgency, // critical, high, medium, low
            image: campaignData.image || "",
            status: 'active', // active, paused, completed, failed
            deadline: campaignData.deadline,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            donationCount: 0
        });
        console.log("✅ Campaign created successfully:", newCampaignRef.key);
        return newCampaignRef.key;
    } catch (error) {
        console.error('❌ Error creating campaign:', error);
        throw error;
    }
}

// GET ALL CAMPAIGNS FOR SHELTER
export function getShelterCampaigns(shelterId, callback) {
    const campaignRef = ref(database, 'campaigns');
    onValue(campaignRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const campaignsArray = Object.entries(data)
                .map(([key, value]) => ({
                    firebaseId: key,
                    ...value
                }))
                .filter(campaign => campaign.shelterId === shelterId);
            callback(campaignsArray);
        } else {
            callback([]);
        }
    });
}

// GET SINGLE CAMPAIGN
export function getCampaign(campaignId, callback) {
    const campaignRef = ref(database, `campaigns/${campaignId}`);
    onValue(campaignRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            callback({
                firebaseId: campaignId,
                ...data
            });
        }
    });
}

// UPDATE CAMPAIGN
export async function updateCampaign(campaignId, campaignData) {
    try {
        const campaignRef = ref(database, `campaigns/${campaignId}`);
        await update(campaignRef, {
            ...campaignData,
            updatedAt: new Date().toISOString()
        });
        console.log("✅ Campaign updated successfully");
    } catch (error) {
        console.error('❌ Error updating campaign:', error);
        throw error;
    }
}

// DELETE CAMPAIGN
export async function deleteCampaign(campaignId) {
    try {
        const campaignRef = ref(database, `campaigns/${campaignId}`);
        await remove(campaignRef);
        console.log("✅ Campaign deleted successfully");
    } catch (error) {
        console.error('❌ Error deleting campaign:', error);
        throw error;
    }
}

// ============================================
// DONATIONS & FUNDRAISING
// ============================================

// RECORD DONATION
export async function recordDonation(campaignId, donationData) {
    try {
        const donationRef = ref(database, 'donations');
        const newDonationRef = await push(donationRef, {
            campaignId: campaignId,
            amount: parseFloat(donationData.amount),
            donor: donationData.donor || "Anonymous",
            email: donationData.email || "",
            phone: donationData.phone || "",
            message: donationData.message || "",
            paymentMethod: donationData.paymentMethod || "online", // online, bank, cash
            timestamp: new Date().toISOString(),
            status: 'completed' // completed, pending, failed
        });

        // Update campaign current amount
        const campaignRef = ref(database, `campaigns/${campaignId}`);
        const campaignSnapshot = await new Promise(resolve => {
            onValue(campaignRef, (snapshot) => {
                resolve(snapshot.val());
            }, { onlyOnce: true });
        });

        await update(campaignRef, {
            currentAmount: (campaignSnapshot.currentAmount || 0) + parseFloat(donationData.amount),
            donationCount: (campaignSnapshot.donationCount || 0) + 1
        });

        console.log("✅ Donation recorded successfully:", newDonationRef.key);
        return newDonationRef.key;
    } catch (error) {
        console.error('❌ Error recording donation:', error);
        throw error;
    }
}

// GET CAMPAIGN DONATIONS
export function getCampaignDonations(campaignId, callback) {
    const donationRef = ref(database, 'donations');
    onValue(donationRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const donationsArray = Object.entries(data)
                .map(([key, value]) => ({
                    firebaseId: key,
                    ...value
                }))
                .filter(donation => donation.campaignId === campaignId);
            callback(donationsArray);
        } else {
            callback([]);
        }
    });
}

// GET CAMPAIGN PROGRESS (% funded)
export function getCampaignProgress(campaignId, callback) {
    const campaignRef = ref(database, `campaigns/${campaignId}`);
    onValue(campaignRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const progress = {
                goalAmount: data.goalAmount,
                currentAmount: data.currentAmount || 0,
                percentage: ((data.currentAmount || 0) / data.goalAmount) * 100,
                donationCount: data.donationCount || 0,
                remainingAmount: data.goalAmount - (data.currentAmount || 0),
                status: data.status
            };
            callback(progress);
        }
    });
}

// ============================================
// SHELTER ANALYTICS
// ============================================

// GET SHELTER STATISTICS
export function getShelterStats(shelterId, callback) {
    let stats = {
        totalDogs: 0,
        adoptedDogs: 0,
        adoptionForms: 0,
        totalDonations: 0,
        activeCampaigns: 0,
        completedCampaigns: 0
    };

    // Get shelter dogs
    const dogsRef = ref(database, 'dogs');
    onValue(dogsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const shelterDogs = Object.values(data).filter(dog => dog.shelterId === shelterId);
            stats.totalDogs = shelterDogs.length;
            stats.adoptedDogs = shelterDogs.filter(dog => dog.status === 'adopted').length;
        }
        callback(stats);
    });

    // Get adoption forms for this shelter's dogs
    const formsRef = ref(database, 'adoptionForms');
    onValue(formsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            stats.adoptionForms = Object.values(data).length;
        }
    });

    // Get campaigns
    const campaignRef = ref(database, 'campaigns');
    onValue(campaignRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const shelterCampaigns = Object.values(data).filter(campaign => campaign.shelterId === shelterId);
            stats.activeCampaigns = shelterCampaigns.filter(c => c.status === 'active').length;
            stats.completedCampaigns = shelterCampaigns.filter(c => c.status === 'completed').length;
            stats.totalDonations = shelterCampaigns.reduce((sum, c) => sum + (c.currentAmount || 0), 0);
        }
    });
}

// GET ADOPTION METRICS FOR CHARTS
export function getAdoptionMetrics(shelterId, callback) {
    const dogsRef = ref(database, 'dogs');
    onValue(dogsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const shelterDogs = Object.values(data).filter(dog => dog.shelterId === shelterId);
            
            // Group by breed
            const breedStats = {};
            shelterDogs.forEach(dog => {
                if (!breedStats[dog.breed]) {
                    breedStats[dog.breed] = { available: 0, adopted: 0 };
                }
                if (dog.status === 'adopted') {
                    breedStats[dog.breed].adopted++;
                } else {
                    breedStats[dog.breed].available++;
                }
            });

            callback(breedStats);
        } else {
            callback({});
        }
    });
}

// GET DONATION METRICS FOR CHARTS
export function getDonationMetrics(campaignId, callback) {
    getCampaignDonations(campaignId, (donations) => {
        if (!donations || donations.length === 0) {
            callback([]);
            return;
        }

        // Group donations by date
        const donationsByDate = {};
        donations.forEach(donation => {
            const date = new Date(donation.timestamp).toLocaleDateString();
            if (!donationsByDate[date]) {
                donationsByDate[date] = 0;
            }
            donationsByDate[date] += donation.amount;
        });

        const metricsArray = Object.entries(donationsByDate).map(([date, amount]) => ({
            date,
            amount,
            cumulative: amount
        }));

        callback(metricsArray);
    });
}