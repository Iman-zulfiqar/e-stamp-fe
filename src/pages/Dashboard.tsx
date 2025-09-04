import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, FileBarChart } from 'lucide-react';
import { useCurrentUser } from '@/queries/auth';

export default function Dashboard() {
  const { data: user, isLoading } = useCurrentUser()
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl capitalize font-bold text-gray-900 mb-2">
            Welcome, {user?.name}!
          </h2>
          <p className="text-gray-600">
            Choose an option below to get started with the E-Stamp system.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Submit New Application */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" 
                onClick={() => navigate('/submit-application')}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Submit New Application</CardTitle>
                  <CardDescription>
                    Create a new e-stamp application with all required details
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Fill out the application form with applicant information, agent details (if applicable), 
                and stamp specifications to generate a new e-stamp.
              </p>
              <Button className="w-full">
                Start New Application
              </Button>
            </CardContent>
          </Card>

          {/* View Reports */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate('/reports')}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileBarChart className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <CardTitle>View Generated Reports</CardTitle>
                  <CardDescription>
                    Access all generated e-stamps and download PDFs
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Browse through all submitted applications, view their status, and download 
                the generated e-stamp PDFs with QR codes for verification.
              </p>
              <Button className="w-full" variant="outline">
                View All Reports
              </Button>
            </CardContent>
          </Card>
        </div>
    </div>
  );
}