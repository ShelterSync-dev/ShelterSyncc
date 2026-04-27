import { 
    loginShelter, 
    logoutShelter, 
    getCurrentShelter, 
    getShelterProfile,
    updateShelterProfile,
    createCampaign,
    getShelterCampaigns,
    getCampaignProgress,
    getCampaignDonations,
    recordDonation,
    addDogToFirebase,
    getAllDogsFromFirebase,
    updateDogInFirebase,
    deleteDogFromFirebase,
    getShelterStats,
    getAdoptionMetrics,
    getDonationMetrics,
    updateCampaign,
    deleteCampaign
} from './firebase-config.js';

// Global variables
let currentShelter = null;
let shelterData = null;
let dogsData = [];
let campaignsData = [];
let donationsData = [];
let charts = {};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    setupEventListeners();
});

function checkAuthentication() {
    getCurrentShelter((shelter) => {
        if (!shelter) {
            window.location.href = 'shelter-login.html';
            return;
        }
        currentShelter = shelter;
        loadShelterData();
        loadInitialData();
    });
}

function setupEventListeners() {
    // Add Dog Form
    document.getElementById('addDogForm')?.addEventListener('submit', handleAddDog);
    
    // Create Campaign Form
    document.getElementById('createCampaignForm')?.addEventListener('submit', handleCreateCampaign);
    
    // Profile Form
    document.getElementById('profileForm')?.addEventListener('submit', handleUpdateProfile);

    // Filter Dogs
    document.getElementById('dogStatusFilter')?.addEventListener('change', filterDogs);
    document.getElementById('dogBreedFilter')?.addEventListener('change', filterDogs);

    // Hamburger Menu
    document.getElementById('hamburger')?.addEventListener('click', toggleMobileMenu);
}

// ============================================
// DATA LOADING
// ============================================

function loadShelterData() {
    if (!currentShelter) return;
    
    getShelterProfile(currentShelter.uid, (profile) => {
        if (profile) {
            shelterData = profile;
            document.getElementById('shelterName').textContent = profile.name || 'Shelter Dashboard';
            loadProfileForm();
        }
    });
}

function loadInitialData() {
    loadStats();
    loadDogs();
    loadCampaigns();
    loadDonations();
}

function loadStats() {
    getShelterStats(currentShelter.uid, (stats) => {
        document.getElementById('statTotalDogs').textContent = stats.totalDogs;
        document.getElementById('statAdoptedDogs').textContent = stats.adoptedDogs;
        document.getElementById('statActiveCampaigns').textContent = stats.activeCampaigns;
        document.getElementById('statTotalDonations').textContent = '₹' + stats.totalDonations.toLocaleString();
    });
}

function loadDogs() {
    getAllDogsFromFirebase((dogs) => {
        dogsData = dogs.filter(dog => dog.shelterId === currentShelter.uid);
        renderDogsTable(dogsData);
    });
}

function loadCampaigns() {
    getShelterCampaigns(currentShelter.uid, (campaigns) => {
        campaignsData = campaigns;
        renderCampaigns(campaigns);
        loadDonations(); // Load donations for campaigns
    });
}

function loadDonations() {
    const allDonations = [];
    campaignsData.forEach(campaign => {
        getCampaignDonations(campaign.firebaseId, (donations) => {
            donationsData = [...donationsData, ...donations];
            renderDonationsTable(donationsData);
        });
    });
}

function loadProfileForm() {
    if (!shelterData) return;
    document.getElementById('profileName').value = shelterData.name || '';
    document.getElementById('profileCity').value = shelterData.city || '';
    document.getElementById('profileEmail').value = shelterData.email || '';
    document.getElementById('profilePhone').value = shelterData.phone || '';
    document.getElementById('profileAddress').value = shelterData.address || '';
    document.getElementById('profileDescription').value = shelterData.description || '';
}

// ============================================
// TAB SWITCHING
// ============================================

window.switchTab = (tabName) => {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });

    // Remove active class from sidebar
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).style.display = 'block';

    // Add active class to sidebar
    document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');

    // Initialize charts if analytics tab
    if (tabName === 'analytics') {
        setTimeout(() => initializeCharts(), 100);
    }
};

// ============================================
// DOGS MANAGEMENT
// ============================================

window.openAddDogModal = () => {
    document.getElementById('addDogModal').classList.add('active');
};

async function handleAddDog(e) {
    e.preventDefault();
    
    const dogData = {
        name: document.getElementById('dogName').value,
        breed: document.getElementById('dogBreed').value,
        age: document.getElementById('dogAge').value,
        gender: document.getElementById('dogGender').value,
        description: document.getElementById('dogDescription').value,
        status: document.getElementById('dogStatus').value,
        shelterId: currentShelter.uid,
        image: "🐕",
        createdAt: new Date().toISOString()
    };

    try {
        await addDogToFirebase(dogData);
        alert('✅ Dog added successfully!');
        document.getElementById('addDogForm').reset();
        closeModal('addDogModal');
        loadDogs();
    } catch (error) {
        alert('❌ Error adding dog: ' + error.message);
    }
}

function renderDogsTable(dogs) {
    const tbody = document.getElementById('dogsTableBody');
    if (dogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No dogs found. Add your first dog!</td></tr>';
        return;
    }

    tbody.innerHTML = dogs.map(dog => `
        <tr>
            <td><strong>${dog.name}</strong></td>
            <td>${dog.breed}</td>
            <td>${dog.age}</td>
            <td><span class="status-badge status-${dog.status}">${dog.status}</span></td>
            <td>${new Date(dog.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="btn-action" onclick="editDog('${dog.firebaseId}')">✏️</button>
                <button class="btn-action danger" onclick="deleteDog('${dog.firebaseId}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function filterDogs() {
    const status = document.getElementById('dogStatusFilter').value;
    const breed = document.getElementById('dogBreedFilter').value;

    let filtered = dogsData;
    if (status) filtered = filtered.filter(dog => dog.status === status);
    if (breed) filtered = filtered.filter(dog => dog.breed === breed);

    renderDogsTable(filtered);
}

window.editDog = (dogId) => {
    alert('Edit feature coming soon!');
};

window.deleteDog = (dogId) => {
    if (confirm('Are you sure you want to delete this dog?')) {
        deleteDogFromFirebase(dogId).then(() => {
            alert('✅ Dog deleted successfully!');
            loadDogs();
        }).catch(error => alert('❌ Error: ' + error.message));
    }
};

// ============================================
// CAMPAIGNS MANAGEMENT
// ============================================

window.openCreateCampaignModal = () => {
    document.getElementById('createCampaignModal').classList.add('active');
};

async function handleCreateCampaign(e) {
    e.preventDefault();

    const deadlineDays = parseInt(document.getElementById('campaignDeadline').value) || 30;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + deadlineDays);

    const campaignData = {
        title: document.getElementById('campaignTitle').value,
        description: document.getElementById('campaignDescription').value,
        goalAmount: document.getElementById('campaignGoal').value,
        urgency: document.getElementById('campaignUrgency').value,
        deadline: deadline.toISOString()
    };

    try {
        await createCampaign(currentShelter.uid, campaignData);
        alert('✅ Campaign created successfully!');
        document.getElementById('createCampaignForm').reset();
        closeModal('createCampaignModal');
        loadCampaigns();
    } catch (error) {
        alert('❌ Error creating campaign: ' + error.message);
    }
}

function renderCampaigns(campaigns) {
    const grid = document.getElementById('campaignsGrid');
    
    if (campaigns.length === 0) {
        grid.innerHTML = '<p class="loading">No campaigns yet. Create one to start fundraising!</p>';
        return;
    }

    grid.innerHTML = campaigns.map(campaign => {
        const progress = (campaign.currentAmount / campaign.goalAmount) * 100;
        const urgencyEmoji = {
            'critical': '🔴',
            'high': '🟠',
            'medium': '🟡',
            'low': '🟢'
        }[campaign.urgency] || '⚪';

        return `
            <div class="campaign-card">
                <div class="campaign-header">
                    <h3>${campaign.title}</h3>
                    <span class="urgency-badge">${urgencyEmoji} ${campaign.urgency.toUpperCase()}</span>
                </div>
                
                <p class="campaign-description">${campaign.description}</p>

                <div class="progress-section">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="progress-info">
                        <span class="current">₹${(campaign.currentAmount || 0).toLocaleString()}</span>
                        <span class="total">of ₹${campaign.goalAmount.toLocaleString()}</span>
                        <span class="percentage">${Math.round(progress)}%</span>
                    </div>
                </div>

                <div class="campaign-stats">
                    <div class="stat">
                        <span class="label">Donors</span>
                        <span class="value">${campaign.donationCount || 0}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Status</span>
                        <span class="value status">${campaign.status}</span>
                    </div>
                </div>

                <div class="campaign-actions">
                    <button class="btn-small" onclick="viewCampaignDetails('${campaign.firebaseId}')">👁️ View</button>
                    <button class="btn-small" onclick="editCampaign('${campaign.firebaseId}')">✏️ Edit</button>
                    <button class="btn-small danger" onclick="deleteCampaignConfirm('${campaign.firebaseId}')">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

window.viewCampaignDetails = (campaignId) => {
    alert('Campaign details view coming soon!');
};

window.editCampaign = (campaignId) => {
    alert('Campaign edit feature coming soon!');
};

window.deleteCampaignConfirm = (campaignId) => {
    if (confirm('Are you sure you want to delete this campaign?')) {
        deleteCampaign(campaignId).then(() => {
            alert('✅ Campaign deleted!');
            loadCampaigns();
        }).catch(error => alert('❌ Error: ' + error.message));
    }
};

// ============================================
// DONATIONS
// ============================================

function renderDonationsTable(donations) {
    const tbody = document.getElementById('donationsTableBody');
    
    if (donations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">No donations yet</td></tr>';
        return;
    }

    // Sort by most recent
    const sorted = [...donations].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    tbody.innerHTML = sorted.map(donation => `
        <tr>
            <td>${campaignsData.find(c => c.firebaseId === donation.campaignId)?.title || 'Unknown'}</td>
            <td>${donation.donor}</td>
            <td><strong>₹${donation.amount.toLocaleString()}</strong></td>
            <td>${new Date(donation.timestamp).toLocaleDateString()}</td>
            <td>${donation.message || '-'}</td>
        </tr>
    `).join('');
}

// ============================================
// PROFILE MANAGEMENT
// ============================================

async function handleUpdateProfile(e) {
    e.preventDefault();

    const profileData = {
        name: document.getElementById('profileName').value,
        city: document.getElementById('profileCity').value,
        email: document.getElementById('profileEmail').value,
        phone: document.getElementById('profilePhone').value,
        address: document.getElementById('profileAddress').value,
        description: document.getElementById('profileDescription').value
    };

    try {
        await updateShelterProfile(currentShelter.uid, profileData);
        alert('✅ Profile updated successfully!');
        loadShelterData();
    } catch (error) {
        alert('❌ Error updating profile: ' + error.message);
    }
}

// ============================================
// ANALYTICS & CHARTS
// ============================================

function initializeCharts() {
    getAdoptionMetrics(currentShelter.uid, (breedStats) => {
        createBreedsChart(breedStats);
        createAdoptionChart(breedStats);
    });

    createFundraiserChart();
    createDonationTrendChart();
}

function createBreedsChart(breedStats) {
    const ctx = document.getElementById('breedsChart')?.getContext('2d');
    if (!ctx) return;

    if (charts.breeds) charts.breeds.destroy();

    const labels = Object.keys(breedStats);
    const availableData = labels.map(breed => breedStats[breed].available);

    charts.breeds = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Dogs Available',
                data: availableData,
                backgroundColor: '#FF914D',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function createAdoptionChart(breedStats) {
    const ctx = document.getElementById('adoptionChart')?.getContext('2d');
    if (!ctx) return;

    if (charts.adoption) charts.adoption.destroy();

    let totalAvailable = 0, totalAdopted = 0;
    Object.values(breedStats).forEach(stats => {
        totalAvailable += stats.available;
        totalAdopted += stats.adopted;
    });

    charts.adoption = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Available', 'Adopted'],
            datasets: [{
                data: [totalAvailable, totalAdopted],
                backgroundColor: ['#FF914D', '#27AE60'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true
        }
    });
}

function createFundraiserChart() {
    const ctx = document.getElementById('fundraiserChart')?.getContext('2d');
    if (!ctx) return;

    if (charts.fundraiser) charts.fundraiser.destroy();

    const activeGoals = campaignsData
        .filter(c => c.status === 'active')
        .map(c => ({
            title: c.title.substring(0, 15),
            progress: (c.currentAmount / c.goalAmount) * 100
        }));

    if (activeGoals.length === 0) {
        ctx.canvas.parentElement.innerHTML = '<p class="loading">No active campaigns</p>';
        return;
    }

    charts.fundraiser = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: activeGoals.map(g => g.title),
            datasets: [{
                label: 'Fundraising Progress (%)',
                data: activeGoals.map(g => g.progress),
                backgroundColor: '#FF914D',
                borderRadius: 8
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                x: { max: 100 }
            }
        }
    });
}

function createDonationTrendChart() {
    const ctx = document.getElementById('donationTrendChart')?.getContext('2d');
    if (!ctx) return;

    if (charts.donationTrend) charts.donationTrend.destroy();

    // Group donations by date
    const donationsByDate = {};
    donationsData.forEach(donation => {
        const date = new Date(donation.timestamp).toLocaleDateString();
        donationsByDate[date] = (donationsByDate[date] || 0) + donation.amount;
    });

    const dates = Object.keys(donationsByDate).sort();
    const amounts = dates.map(date => donationsByDate[date]);

    charts.donationTrend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Donations (₹)',
                data: amounts,
                borderColor: '#FF914D',
                backgroundColor: 'rgba(255, 145, 77, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: true }
            }
        }
    });
}

// ============================================
// MODAL MANAGEMENT
// ============================================

window.closeModal = (modalId) => {
    document.getElementById(modalId).classList.remove('active');
};

window.onclick = (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
};

// ============================================
// LOGOUT
// ============================================

window.logoutShelter = () => {
    if (confirm('Are you sure you want to logout?')) {
        logoutShelter().then(() => {
            window.location.href = 'shelter-login.html';
        }).catch(error => alert('❌ Logout error: ' + error.message));
    }
};

// ============================================
// MOBILE MENU
// ============================================

function toggleMobileMenu() {
    document.getElementById('navMenu').classList.toggle('active');
    document.getElementById('hamburger').classList.toggle('active');
}