import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { House, MessageSquare, Star, Play, MapPin, Search } from "lucide-react";
import { COUNTRIES } from "./components/RouteSetupPanel.jsx";

const DEFAULT_POSTS = [
  {
    id: "1",
    author: "DrivingInstructor_Jane",
    title: "Challenging Roundabouts in Canberra",
    originQuery: "Parliament House, Canberra",
    destQuery: "National Museum of Australia, Canberra",
    country: "AU",
    comments: [
      { author: "Student_Bob", text: "This was really helpful for my test!" }
    ],
    timestamp: new Date().toISOString()
  },
  {
    id: "2",
    author: "TestPrepMaster",
    title: "Classic Driving Test Route - California",
    originQuery: "Santa Monica Pier, CA",
    destQuery: "Venice Beach, CA",
    country: "US",
    comments: [],
    timestamp: new Date().toISOString()
  }
];

function CommunityPost({ post }) {
  const navigate = useNavigate();
  const [placeDetails, setPlaceDetails] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(post.comments || []);
  const mapRef = useRef(null);

  useEffect(() => {
    // If we have an origin Place ID or we want to search for the query to get a photo
    if (window.google) {
      const map = new google.maps.Map(document.createElement("div"));
      const service = new google.maps.places.PlacesService(map);
      
      const request = {
        query: post.destQuery,
        fields: ['name', 'rating', 'photos']
      };

      service.findPlaceFromQuery(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results && results.length > 0) {
          const placeId = results[0].place_id;
          if (placeId) {
             service.getDetails({ placeId, fields: ['name', 'rating', 'photos'] }, (place, detailStatus) => {
               if (detailStatus === google.maps.places.PlacesServiceStatus.OK) {
                 setPlaceDetails(place);
               }
             });
          }
        }
      });
    }
  }, [post]);

  const handleLaunch = () => {
    navigate("/simulator", {
      state: {
        sample: true,
        originQuery: post.originQuery,
        destQuery: post.destQuery,
        country: post.country
      }
    });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const newComment = { author: "Current_User", text: commentText };
    const newComments = [...comments, newComment];
    setComments(newComments);
    setCommentText("");
    
    // Update local storage
    const stored = JSON.parse(localStorage.getItem("communityPosts") || "[]");
    const updated = stored.map(p => p.id === post.id ? { ...p, comments: newComments } : p);
    localStorage.setItem("communityPosts", JSON.stringify(updated));
  };

  return (
    <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl overflow-hidden mb-8 shadow-xl">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-1">{post.title}</h3>
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {post.author.charAt(0)}
              </span>
              Posted by {post.author}
            </span>
          </div>
          <button 
            onClick={handleLaunch}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors text-sm"
          >
            <Play size={16} /> Load in Simulator
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 mb-6">
          <div className="flex-1 bg-white/5 rounded-xl p-4">
            <div className="flex items-start gap-3 mb-3">
              <MapPin className="text-[#a5d6a7] mt-0.5" size={18} />
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block">Origin</span>
                <span className="text-sm text-white/90">{post.originQuery}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="text-[#ffb74d] mt-0.5" size={18} />
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block">Destination</span>
                <span className="text-sm text-white/90">{post.destQuery}</span>
              </div>
            </div>
          </div>

          {placeDetails && (
            <div className="flex-1">
              {placeDetails.photos && placeDetails.photos.length > 0 && (
                <div className="h-32 w-full rounded-xl overflow-hidden mb-2 relative">
                  <img 
                    src={placeDetails.photos[0].getUrl({ maxWidth: 400 })} 
                    alt="Destination" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  {placeDetails.rating && (
                     <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 backdrop-blur px-2 py-1 rounded-md">
                        <Star className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className="text-white text-xs font-bold">{placeDetails.rating}</span>
                     </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        
        {/* Comments Section */}
        <div className="border-t border-white/10 pt-4">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <MessageSquare size={16} /> Discussion ({comments.length})
          </h4>
          
          <div className="space-y-3 mb-4">
            {comments.map((c, i) => (
              <div key={i} className="bg-white/5 rounded-lg p-3 text-sm">
                <span className="font-bold text-primary mr-2">{c.author}:</span>
                <span className="text-white/80">{c.text}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddComment} className="flex gap-2">
            <input 
              type="text" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
            />
            <button 
              type="submit"
              disabled={!commentText.trim()}
              className="bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", originQuery: "", destQuery: "", country: "AU" });

  useEffect(() => {
    const stored = localStorage.getItem("communityPosts");
    if (!stored) {
      localStorage.setItem("communityPosts", JSON.stringify(DEFAULT_POSTS));
      setPosts(DEFAULT_POSTS);
    } else {
      setPosts(JSON.parse(stored));
    }
  }, []);

  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (!newPost.title || !newPost.originQuery || !newPost.destQuery) return;

    const post = {
      id: Date.now().toString(),
      author: "Current_User",
      title: newPost.title,
      originQuery: newPost.originQuery,
      destQuery: newPost.destQuery,
      country: newPost.country,
      comments: [],
      timestamp: new Date().toISOString()
    };

    const updatedPosts = [post, ...posts];
    setPosts(updatedPosts);
    localStorage.setItem("communityPosts", JSON.stringify(updatedPosts));
    setShowNewPostForm(false);
    setNewPost({ title: "", originQuery: "", destQuery: "", country: "AU" });
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden pt-20 pb-12">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-border">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-black hover:text-primary transition-colors">
            <House size={20} />
            <span className="font-display font-bold">Back to Home</span>
          </Link>
          <span className="font-display font-bold text-lg text-foreground">
            Community Routes
          </span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6">
        <div className="flex justify-between items-center gap-10 mb-8">
          <div className="w-2/3">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-800 mb-2">Test Routes Library</h1>
            <p className="text-muted-foreground text-sm">Discover and practice routes shared by instructors and students. Currently, data is locally stored and not publicly shared.</p>
          </div>
          <button 
            onClick={() => setShowNewPostForm(!showNewPostForm)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground w-1/3 font-bold py-2.5 px-5 rounded-lg transition-colors shadow-lg shadow-primary/20"
          >
            {showNewPostForm ? "Cancel" : "Share a Route"}
          </button>
        </div>

        {showNewPostForm && (
          <form onSubmit={handlePostSubmit} className="bg-[#1a1a2e] border border-primary/30 rounded-2xl p-6 mb-8 shadow-[0_0_30px_rgba(var(--primary),0.1)]">
            <h2 className="text-xl font-bold text-white mb-4">Share a New Route</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase mb-1">Route Title</label>
                <input 
                  type="text" 
                  value={newPost.title}
                  onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                  placeholder="e.g. Challenging City Intersections"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  required
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#a5d6a7] uppercase mb-1">Origin</label>
                  <input 
                    type="text" 
                    value={newPost.originQuery}
                    onChange={(e) => setNewPost({...newPost, originQuery: e.target.value})}
                    placeholder="Starting address"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#a5d6a7]/50"
                    required
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#ffb74d] uppercase mb-1">Destination</label>
                  <input 
                    type="text" 
                    value={newPost.destQuery}
                    onChange={(e) => setNewPost({...newPost, destQuery: e.target.value})}
                    placeholder="Ending address"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ffb74d]/50"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/70 uppercase mb-1">Region</label>
                <select 
                  value={newPost.country}
                  onChange={(e) => setNewPost({...newPost, country: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                >
                  {COUNTRIES.map(c => (
                    <option key={c.code} value={c.code} className="bg-[#1e1e2d]">{c.name}</option>
                  ))}
                </select>
              </div>
              <button 
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-colors"
              >
                Post Route
              </button>
            </div>
          </form>
        )}

        <div className="space-y-6">
          {posts.map(post => (
            <CommunityPost key={post.id} post={post} />
          ))}
          {posts.length === 0 && (
             <div className="text-center py-12 text-muted-foreground">
               No routes shared yet. Be the first!
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
