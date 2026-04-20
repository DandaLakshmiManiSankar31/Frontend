import Patient from '../assets/homepage/patient.svg';
import Pending from '../assets/homepage/pending.svg';
import Report from '../assets/homepage/report.svg';
import TestDone from '../assets/homepage/test-done.svg';
import TestLeft from '../assets/homepage/test-left.svg';
import Cancelled from "../assets/homepage/cancelled-icon.svg"

export const StatsData = [
    {
        "name": "total_patient",
        "image": Patient,
        "title": "Total Patient",
        "desc": "Patients",
    },
    {
        "name": "total_report",
        "image": TestLeft,
        "title": "Total Report",
        "desc": "Reports",
    },
    {
        "name": "total_pending",
        "image": TestDone,
        "title": "Reports(Pending)",
        "desc": "Reports",
    },

    {
        "name": "total_done",
        "image": Pending,
        "title": "Reports(Completed)",
        "desc": "Reports",
    },
    {
        "name": "total_left",
        "image": Report,
        "title": "Reports(In Progress)",
        "desc": "Reports",
    },
    {
        "name" : "cancelled",
        "image" : Cancelled,
        "title" : "Cancelled Patients",
        "desc" : "Patients"
    }

];

export const AssociatedLabAccountDetailsData = [
    {
        "name": "total_patient",
        "image": Patient,
        "title": "Total Patient",
        "desc": "Patients",
    },
    {
        "name": "total_report",
        "image": TestLeft,
        "title": "Total Report",
        "desc": "Reports",
    },
    {
        "name": "total_test_count",
        "image": TestDone,
        "title": "Total Test Count",
        "desc": "Reports",
    },
    {
        "name": "total_pending_reports",
        "image": Report,
        "title": "Total Pending Report",
        "desc": "Reports",
    }
];