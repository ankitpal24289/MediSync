import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Specialization from '../models/Specialization.js';

/**
 * @desc    Get currently logged in doctor profile
 * @route   GET /api/doctors/profile
 * @access  Private (Doctor only)
 */
export const getDoctorProfile = async (req, res, next) => {
  try {
    let doctor = await Doctor.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone avatar isVerified'
    );

    if (!doctor) {
      doctor = await Doctor.create({ user: req.user._id });
      doctor = await doctor.populate('user', 'name email phone avatar isVerified');
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update doctor clinical profile & practice settings
 * @route   PUT /api/doctors/profile
 * @access  Private (Doctor only)
 */
export const updateDoctorProfile = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      specialization,
      qualifications,
      experienceYears,
      licenseNumber,
      bio,
      clinicName,
      clinicAddress,
      consultationFeeOnline,
      consultationFeeOffline,
      appointmentDurationMinutes,
    } = req.body;

    // Update base user details if provided
    if (name || phone !== undefined) {
      const user = await User.findById(req.user._id);
      if (user) {
        if (name) user.name = name;
        if (phone !== undefined) user.phone = phone;
        await user.save();
      }
    }

    let doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      doctor = new Doctor({ user: req.user._id });
    }

    if (specialization !== undefined) doctor.specialization = specialization;
    if (qualifications !== undefined) {
      doctor.qualifications = Array.isArray(qualifications)
        ? qualifications
        : qualifications.split(',').map((q) => q.trim());
    }
    if (experienceYears !== undefined) doctor.experienceYears = Number(experienceYears);
    if (licenseNumber !== undefined) doctor.licenseNumber = licenseNumber;
    if (bio !== undefined) doctor.bio = bio;
    if (clinicName !== undefined) doctor.clinicName = clinicName;
    if (clinicAddress !== undefined) doctor.clinicAddress = clinicAddress;
    if (consultationFeeOnline !== undefined) doctor.consultationFeeOnline = Number(consultationFeeOnline);
    if (consultationFeeOffline !== undefined) doctor.consultationFeeOffline = Number(consultationFeeOffline);
    if (appointmentDurationMinutes !== undefined) {
      doctor.appointmentDurationMinutes = Number(appointmentDurationMinutes);
    }

    await doctor.save();

    const populatedDoctor = await Doctor.findById(doctor._id).populate(
      'user',
      'name email phone avatar isVerified'
    );

    res.status(200).json({
      success: true,
      message: 'Doctor practice profile updated successfully',
      doctor: populatedDoctor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all doctors with filtering, search, and sorting
 * @route   GET /api/doctors
 * @access  Public
 */
export const getAllDoctors = async (req, res, next) => {
  try {
    const {
      search,
      specialization,
      consultationType,
      minFee,
      maxFee,
      status,
      sortBy = 'rating',
    } = req.query;

    const query = {};

    // By default, public doctor directory shows only approved doctors
    // If admin is requesting specific status (e.g. status='all' or status='pending')
    if (status === 'all') {
      // no status filter
    } else if (status) {
      query.status = status;
    } else {
      query.status = 'approved';
    }

    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: new RegExp(`^${specialization}$`, 'i') };
    }

    // Fee filtering
    if (consultationType === 'online') {
      if (minFee || maxFee) {
        query.consultationFeeOnline = {};
        if (minFee) query.consultationFeeOnline.$gte = Number(minFee);
        if (maxFee) query.consultationFeeOnline.$lte = Number(maxFee);
      }
    } else if (consultationType === 'offline') {
      if (minFee || maxFee) {
        query.consultationFeeOffline = {};
        if (minFee) query.consultationFeeOffline.$gte = Number(minFee);
        if (maxFee) query.consultationFeeOffline.$lte = Number(maxFee);
      }
    } else if (minFee || maxFee) {
      // Either online or offline fee falls within range
      const feeConditions = [];
      const onlineCond = {};
      const offlineCond = {};
      if (minFee) {
        onlineCond.$gte = Number(minFee);
        offlineCond.$gte = Number(minFee);
      }
      if (maxFee) {
        onlineCond.$lte = Number(maxFee);
        offlineCond.$lte = Number(maxFee);
      }
      query.$or = [
        { consultationFeeOnline: onlineCond },
        { consultationFeeOffline: offlineCond },
      ];
    }

    // Determine sorting order
    let sortOptions = { ratingAvg: -1, totalReviews: -1 };
    if (sortBy === 'experience') {
      sortOptions = { experienceYears: -1 };
    } else if (sortBy === 'fee_low') {
      sortOptions = { consultationFeeOnline: 1 };
    } else if (sortBy === 'fee_high') {
      sortOptions = { consultationFeeOnline: -1 };
    }

    // Populate user and perform text search across User name and Doctor fields if search is passed
    let doctors = await Doctor.find(query)
      .populate('user', 'name email phone avatar isVerified')
      .sort(sortOptions);

    if (search && search.trim() !== '') {
      const term = search.toLowerCase();
      doctors = doctors.filter((doc) => {
        const docName = doc.user?.name?.toLowerCase() || '';
        const specialty = doc.specialization?.toLowerCase() || '';
        const clinic = doc.clinicName?.toLowerCase() || '';
        const city = doc.clinicAddress?.city?.toLowerCase() || '';
        const bio = doc.bio?.toLowerCase() || '';

        return (
          docName.includes(term) ||
          specialty.includes(term) ||
          clinic.includes(term) ||
          city.includes(term) ||
          bio.includes(term)
        );
      });
    }

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single doctor by ID
 * @route   GET /api/doctors/:id
 * @access  Public
 */
export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate(
      'user',
      'name email phone avatar isVerified createdAt'
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get distinct specializations with doctor count
 * @route   GET /api/doctors/specializations
 * @access  Public
 */
export const getSpecializations = async (req, res, next) => {
  try {
    const specs = await Doctor.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$specialization', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const formattedSpecs = specs.map((s) => ({
      name: s._id,
      count: s.count,
    }));

    res.status(200).json({
      success: true,
      specializations: formattedSpecs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin approve or reject doctor profile
 * @route   PUT /api/doctors/:id/status
 * @access  Private (Admin only)
 */
export const updateDoctorStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be approved, rejected, or pending',
      });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    doctor.status = status;
    doctor.isApproved = status === 'approved';
    await doctor.save();

    // Also update User isVerified flag
    await User.findByIdAndUpdate(doctor.user, {
      isVerified: status === 'approved',
    });

    const populated = await Doctor.findById(doctor._id).populate(
      'user',
      'name email phone isVerified'
    );

    res.status(200).json({
      success: true,
      message: `Doctor status successfully updated to '${status}'`,
      doctor: populated,
    });
  } catch (error) {
    next(error);
  }
};
