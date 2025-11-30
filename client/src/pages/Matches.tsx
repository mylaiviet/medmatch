import { useState, useEffect } from "react";
import { findMatches, mockPhysicians, mockNPs, UserProfile } from "@/lib/mockData";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MapPin, Stethoscope, Award, CheckCircle2, ArrowRight } from "lucide-react";

export default function Matches() {
  // Mock user state (In a real app, this comes from auth context)
  const [currentUser] = useState<UserProfile>(mockNPs[0]); 
  const [matches, setMatches] = useState<ReturnType<typeof findMatches>>([]);

  useEffect(() => {
    // Simulate finding matches based on the current user
    // In this mock, we are pretending to be an NP looking for Physicians
    const results = findMatches(currentUser);
    setMatches(results);
  }, [currentUser]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Your Recommended Matches</h1>
        <p className="text-muted-foreground">
          Based on your profile as a <span className="font-semibold text-primary">{currentUser.specialty} NP</span> in <span className="font-semibold text-primary">{currentUser.location}</span>.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {matches.map((match, index) => (
          <Card key={match.profile.id} className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 group">
            <div className="h-2 bg-gradient-to-r from-primary to-secondary" />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <img 
                    src={match.profile.imageUrl} 
                    alt={match.profile.name} 
                    className="h-16 w-16 rounded-full object-cover border-2 border-white shadow-md"
                  />
                  <div>
                    <h3 className="text-xl font-bold">{match.profile.name}</h3>
                    <div className="flex items-center text-sm text-muted-foreground mb-1">
                      <Stethoscope className="h-3 w-3 mr-1" />
                      {match.profile.specialty}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3 mr-1" />
                      {match.profile.location}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <Badge variant={match.score > 80 ? "default" : "secondary"} className="text-lg px-3 py-1">
                    {match.score}% Match
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="mb-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{match.profile.bio}</p>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Why we matched you</p>
                  <div className="flex flex-wrap gap-2">
                    {match.reasons.map((reason, i) => (
                      <Badge key={i} variant="outline" className="bg-primary/5 border-primary/20 text-primary">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {reason}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mt-4 pt-4 border-t">
                  <div>
                    <span className="text-muted-foreground block">EMR Systems</span>
                    <span className="font-medium">{match.profile.emr.join(", ")}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Experience</span>
                    <span className="font-medium">{match.profile.yearsExperience} Years</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/30 pt-6">
              <Link href={`/agreement?partner=${match.profile.id}`} className="w-full">
                <Button className="w-full gap-2" size="lg">
                  Start Collaboration <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
