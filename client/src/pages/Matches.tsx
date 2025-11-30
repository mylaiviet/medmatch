import { useState, useEffect } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MapPin, Stethoscope, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { findMatches, getProfile } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import type { Profile } from "@shared/schema";
import type { MatchResult } from "@/lib/api";

export default function Matches() {
  const [currentProfileId, setCurrentProfileId] = useState<number | null>(null);

  useEffect(() => {
    const storedId = localStorage.getItem("currentProfileId");
    if (storedId) {
      setCurrentProfileId(parseInt(storedId));
    }
  }, []);

  const { data: currentProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["profile", currentProfileId],
    queryFn: () => getProfile(currentProfileId!),
    enabled: currentProfileId !== null,
  });

  const { data: matches, isLoading: matchesLoading, error } = useQuery({
    queryKey: ["matches", currentProfileId],
    queryFn: () => findMatches(currentProfileId!),
    enabled: currentProfileId !== null,
  });

  if (profileLoading || matchesLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Finding your perfect matches...</p>
        </div>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">No Profile Found</h2>
        <p className="text-muted-foreground mb-6">Please create a profile first to find matches.</p>
        <Link href="/profile">
          <Button data-testid="button-create-profile">Create Profile</Button>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4 text-destructive">Error Loading Matches</h2>
        <p className="text-muted-foreground">{(error as Error).message}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Your Recommended Matches</h1>
        <p className="text-muted-foreground">
          Based on your profile as a <span className="font-semibold text-primary">{currentProfile.specialty} {currentProfile.role}</span> in <span className="font-semibold text-primary">{currentProfile.location}</span>.
        </p>
      </div>

      {!matches || matches.length === 0 ? (
        <Card className="p-12 text-center">
          <Stethoscope className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">No Matches Found Yet</h3>
          <p className="text-muted-foreground">
            We couldn't find any matches at the moment. Try adjusting your profile or check back later.
          </p>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-8">
          {matches.map((match, index) => (
            <Card key={match.profile.id} className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 group" data-testid={`card-match-${match.profile.id}`}>
              <div className="h-2 bg-gradient-to-r from-primary to-secondary" />
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl">
                      {match.profile.fullName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold" data-testid={`text-name-${match.profile.id}`}>{match.profile.fullName}</h3>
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
                    <Badge variant={match.score > 80 ? "default" : "secondary"} className="text-lg px-3 py-1" data-testid={`badge-score-${match.profile.id}`}>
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
                      <span className="font-medium">{match.profile.emrSystems.join(", ")}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Experience</span>
                      <span className="font-medium">{match.profile.yearsExperience} Years</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 pt-6">
                <Link 
                  href={`/agreement?physicianId=${currentProfile.role === 'Physician' ? currentProfile.id : match.profile.id}&npId=${currentProfile.role === 'NP' ? currentProfile.id : match.profile.id}`} 
                  className="w-full"
                >
                  <Button className="w-full gap-2" size="lg" data-testid={`button-collaborate-${match.profile.id}`}>
                    Start Collaboration <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
